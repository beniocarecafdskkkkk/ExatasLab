import io
import json
import smtplib
import tempfile
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch
from mailer import ResendMailer, SMTPMailer, normalize_email
from server import Accounts, Failure, handler

ENV = {'EXATASLAB_SMTP_HOST':'smtp.example.invalid','EXATASLAB_SMTP_USERNAME':'test-user','EXATASLAB_SMTP_PASSWORD':'test-secret','EXATASLAB_MAIL_FROM':'acesso@example.invalid'}
RESEND_ENV = {'EXATASLAB_RESEND_API_KEY':'re_'+('A'*32),'EXATASLAB_MAIL_FROM':'acesso@example.com'}


class FakeResponse:
    status = 200
    def __init__(self, body=b'{"id":"email_test_123"}'):
        self.body=body
    def __enter__(self):return self
    def __exit__(self,*_):pass
    def read(self,n):return self.body[:n]


class MailerTests(unittest.TestCase):
    def test_resend_https_request_shape_and_api_key_is_header_only(self):
        calls=[]
        def opener(request,timeout):
            calls.append((request,timeout));return FakeResponse()
        mailer=ResendMailer(RESEND_ENV,opener)
        mailer('student@example.net','12345678')
        request,timeout=calls[0]
        self.assertEqual(request.full_url,'https://api.resend.com/emails')
        self.assertEqual(request.get_method(),'POST');self.assertEqual(timeout,10)
        self.assertEqual(request.get_header('Authorization'),'Bearer '+RESEND_ENV['EXATASLAB_RESEND_API_KEY'])
        self.assertNotIn(RESEND_ENV['EXATASLAB_RESEND_API_KEY'],request.data.decode())
        payload=json.loads(request.data)
        self.assertEqual(payload['to'],['student@example.net'])
        self.assertIn('12345678',payload['text']);self.assertIn('10 minutos',payload['text'])

    def test_resend_provider_errors_and_bad_responses_do_not_leak(self):
        for opener in [lambda *_,**__: (_ for _ in ()).throw(RuntimeError('secret internal')),lambda *_,**__:FakeResponse(b'not json'),lambda *_,**__:FakeResponse(b'{}')]:
            with self.assertRaises(RuntimeError) as ctx:ResendMailer(RESEND_ENV,opener)('student@example.net','12345678')
            self.assertNotIn('secret',str(ctx.exception))

    def test_resend_requires_api_key_and_valid_from_address(self):
        for env in [{},dict(RESEND_ENV,EXATASLAB_RESEND_API_KEY='bad'),dict(RESEND_ENV,EXATASLAB_MAIL_FROM='bad')]:
            with self.assertRaises(ValueError):ResendMailer(env)

    def test_starttls_before_auth_and_message(self):
        with patch('mailer.smtplib.SMTP') as factory:
            smtp=factory.return_value.__enter__.return_value
            smtp.send_message.return_value={}
            SMTPMailer(ENV)('student@example.invalid','12345678')
            self.assertEqual([x[0] for x in smtp.method_calls],['ehlo','starttls','ehlo','login','send_message'])
            context=smtp.starttls.call_args.kwargs['context']
            self.assertTrue(context.check_hostname)
            message=smtp.send_message.call_args.args[0]
            self.assertEqual(message['To'],'student@example.invalid')
            self.assertIn('12345678',message.get_content())
            self.assertIn('10 minutos',message.get_content())
            self.assertEqual(factory.call_args.kwargs['timeout'],10)

    def test_implicit_tls(self):
        with patch('mailer.smtplib.SMTP_SSL') as factory:
            smtp=factory.return_value.__enter__.return_value;smtp.send_message.return_value={}
            SMTPMailer(dict(ENV,EXATASLAB_SMTP_TLS='ssl'))('student@example.invalid','12345678')
            self.assertEqual(factory.call_args.args[1],465)
            self.assertTrue(factory.call_args.kwargs['context'].check_hostname)
            smtp.starttls.assert_not_called()

    def test_tls_failure_never_sends_credentials(self):
        with patch('mailer.smtplib.SMTP') as factory:
            smtp=factory.return_value.__enter__.return_value
            smtp.starttls.side_effect=smtplib.SMTPNotSupportedError('no TLS')
            with self.assertRaises(smtplib.SMTPNotSupportedError):SMTPMailer(ENV)('student@example.invalid','12345678')
            smtp.login.assert_not_called();smtp.send_message.assert_not_called()

    def test_missing_configuration_and_plaintext_rejected(self):
        for env in [{},dict(ENV,EXATASLAB_SMTP_PASSWORD=''),dict(ENV,EXATASLAB_SMTP_TLS='none')]:
            with self.assertRaises(ValueError):SMTPMailer(env)

    def test_header_injection_and_bad_addresses_rejected(self):
        for email in ['a@example.com\r\nBcc:other@example.com','.a@example.com','a..b@example.com','a@-example.com','a@localhost']:
            with self.assertRaises(ValueError):normalize_email(email)
        self.assertEqual(normalize_email(' Student@Example.com '),'student@example.com')

    def test_refused_recipient_is_failure(self):
        with patch('mailer.smtplib.SMTP') as factory:
            factory.return_value.__enter__.return_value.send_message.return_value={'student@example.invalid':(550,b'refused')}
            with self.assertRaises(smtplib.SMTPException):SMTPMailer(ENV)('student@example.invalid','12345678')


class RealEmailTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.now=1000;self.codes={}
        self.a=Accounts(str(Path(self.tmp.name)/'db'),lambda e,c:self.codes.update({e:c}),lambda:self.now,real_email=True,secret='a'*64)

    def tearDown(self):
        self.a.db.close();self.tmp.cleanup()

    def test_real_address_login_and_no_account_before_verification(self):
        r=self.a.issue('student@example.invalid')
        self.assertNotIn(self.codes['student@example.invalid'],json.dumps(r))
        self.assertEqual(self.a.db.execute('SELECT count(*) FROM users').fetchone()[0],0)
        token=self.a.verify('student@example.invalid',self.codes['student@example.invalid'])
        self.assertFalse(self.a.info(token)['plus'])

    def test_delivery_failure_invalidates_code_without_leaking_error(self):
        def broken(e,c):
            self.codes[e]=c
            raise RuntimeError('password=secret provider internals')
        self.a.deliver=broken
        with self.assertRaises(Failure) as ctx:self.a.issue('student@example.invalid')
        self.assertEqual(ctx.exception.status,503)
        self.assertNotIn('secret',ctx.exception.message)
        with self.assertRaises(Failure):self.a.verify('student@example.invalid',self.codes['student@example.invalid'])

    def test_hourly_limit_persists_and_does_not_reset_on_success(self):
        for _ in range(5):
            self.a.issue('student@example.invalid')
            self.a.verify('student@example.invalid',self.codes['student@example.invalid'])
            self.now+=61
        with self.assertRaises(Failure) as ctx:self.a.issue('student@example.invalid')
        self.assertEqual(ctx.exception.status,429)
        self.now+=3600;self.a.issue('student@example.invalid')

    def test_public_origin_https_required(self):
        for origin in [None,'http://example.com','https://example.com/path','https://user:password@example.com']:
            with self.assertRaises(ValueError):handler(self.a,origin)
        handler(self.a,'https://accounts.example.com')

    def test_secure_cookie_issued_over_configured_origin(self):
        self.a.issue('student@example.invalid')
        cls=handler(self.a,'https://accounts.example.com')
        h=cls.__new__(cls);h.server=MagicMock(server_port=8788)
        h.client_address=('127.0.0.1',1234);h.command='POST';h.path='/api/login/verify'
        body=json.dumps({'email':'student@example.invalid','code':self.codes['student@example.invalid']}).encode()
        h.headers={'Host':'accounts.example.com','Origin':'https://accounts.example.com','Content-Type':'application/json','X-ExatasLab':'local-demo','Content-Length':str(len(body))}
        h.rfile=io.BytesIO(body);h.respond=MagicMock()
        h.run_request()
        self.assertIn('; Secure',h.respond.call_args.args[2])
        self.assertIn('HttpOnly',h.respond.call_args.args[2])

    def test_secret_not_persisted_in_smtp_database(self):
        self.assertEqual(self.a.db.execute('SELECT count(*) FROM config').fetchone()[0],0)
        with self.assertRaises(ValueError):Accounts(':memory:',lambda *_:None,real_email=True)

    def test_abuse_limits_and_window_reset(self):
        for _ in range(30):self.a.limit('login-ip:127.0.0.1',30,600)
        with self.assertRaises(Failure):self.a.limit('login-ip:127.0.0.1',30,600)
        self.now+=600;self.a.limit('login-ip:127.0.0.1',30,600)


if __name__=='__main__':unittest.main()
