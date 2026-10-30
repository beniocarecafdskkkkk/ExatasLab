import copy
import json
import tempfile
import unittest
from pathlib import Path
from server import Accounts, Failure

BACKUP = {'app':'ExatasLab','schemaVersion':1,'questionBankRevision':'audit-2026-v4','storage':{'exataslab-study-v3':{'xp':10,'earned':['funcoes-Q1'],'wisdom':{'math':{'passed':True}}},'exataslab_erros':[{'questionId':'funcoes-Q2'}]}}


class Tests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.now = 1000
        self.codes = {}
        self.path = str(Path(self.tmp.name)/'test.db')
        self.a = Accounts(self.path, lambda email,code:self.codes.update({email:code}), lambda:self.now)

    def tearDown(self):
        self.a.db.close()
        self.tmp.cleanup()

    def login(self, email='a@example.test'):
        self.a.issue(email)
        return self.a.verify(email,self.codes[email])

    def failure(self, status, function, *args):
        with self.assertRaises(Failure) as ctx:
            function(*args)
        self.assertEqual(ctx.exception.status,status)

    def test_real_email_rejected(self):
        self.failure(400,self.a.issue,'student@gmail.com')

    def test_code_single_use_and_expiry(self):
        token=self.login()
        self.failure(401,self.a.verify,'a@example.test',self.codes['a@example.test'])
        self.a.issue('b@example.test');self.now+=601
        self.failure(401,self.a.verify,'b@example.test',self.codes['b@example.test'])
        self.assertTrue(self.a.user(token))

    def test_resend_invalidates_previous_code(self):
        self.a.issue('a@example.test');old=self.codes['a@example.test'];self.now+=61
        self.a.issue('a@example.test')
        if old==self.codes['a@example.test']:
            self.skipTest('Colisão aleatória do código de oito dígitos')
        self.failure(401,self.a.verify,'a@example.test',old)
        self.a.verify('a@example.test',self.codes['a@example.test'])

    def test_rate_limit_and_attempt_limit(self):
        self.a.issue('a@example.test')
        self.failure(429,self.a.issue,'a@example.test')
        wrong='00000000' if self.codes['a@example.test']!='00000000' else '11111111'
        for _ in range(5):self.failure(401,self.a.verify,'a@example.test',wrong)
        self.failure(401,self.a.verify,'a@example.test',self.codes['a@example.test'])

    def test_logout_revokes_session(self):
        t=self.login();self.a.logout(t);self.failure(401,self.a.read,t)

    def test_session_expiry(self):
        t=self.login();self.now+=3600;self.failure(401,self.a.info,t)

    def test_account_isolation(self):
        a=self.login();b=self.login('b@example.test')
        self.a.save(a,BACKUP,0,'request_001')
        self.assertIsNone(self.a.read(b)['backup'])
        self.failure(404,self.a.read,b,1)
        self.failure(401,self.a.read,'forged-session')

    def test_exact_roundtrip_and_no_xp_sum(self):
        t=self.login();self.a.save(t,BACKUP,0,'request_001')
        self.a.save(t,BACKUP,1,'request_002')
        self.assertEqual(self.a.read(t)['backup'],BACKUP)
        self.assertEqual(self.a.read(t,1)['backup'],BACKUP)

    def test_retry_after_lost_response(self):
        t=self.login();self.a.save(t,BACKUP,0,'request_001')
        r=self.a.save(t,BACKUP,0,'request_001')
        self.assertTrue(r['repeated']);self.assertEqual(r['revision'],1)

    def test_reused_operation_with_different_payload(self):
        t=self.login();self.a.save(t,BACKUP,0,'request_001')
        other=copy.deepcopy(BACKUP);other['storage']['exataslab-study-v3']['xp']=999
        self.failure(409,self.a.save,t,other,1,'request_001')
        self.assertEqual(self.a.read(t)['backup'],BACKUP)

    def test_stale_device_cannot_overwrite_and_transaction_recovers(self):
        t=self.login();self.a.save(t,BACKUP,0,'request_001')
        self.failure(409,self.a.save,t,BACKUP,0,'request_002')
        self.assertEqual(self.a.save(t,BACKUP,1,'request_003')['revision'],2)

    def test_data_survives_reopening(self):
        t=self.login();self.a.save(t,BACKUP,0,'request_001');self.a.db.close()
        self.a=Accounts(self.path,lambda *_:None,lambda:self.now)
        self.assertEqual(self.a.read(t)['backup'],BACKUP)

    def test_schema_and_payload_limits(self):
        t=self.login()
        for value in [None,{},dict(BACKUP,schemaVersion=2),dict(BACKUP,storage={}),dict(BACKUP,plus=True)]:
            self.failure(400,self.a.save,t,value,0,'request_001')
        big=copy.deepcopy(BACKUP);big['storage']['exataslab-study-v3']['note']='x'*5_000_001
        self.failure(413,self.a.save,t,big,0,'request_001')
        self.assertEqual(self.a.read(t)['revision'],0)

    def test_client_plus_flag_never_grants_entitlement(self):
        t=self.login();value=copy.deepcopy(BACKUP);value['storage']['exataslab-study-v3']['plus']=True
        self.a.save(t,value,0,'request_001')
        self.assertFalse(self.a.info(t)['plus'])

    def test_server_entitlement_expires(self):
        t=self.login();uid=self.a.user(t)
        self.a.db.execute('INSERT INTO entitlements VALUES (?,?)',(uid,self.now+10))
        self.assertTrue(self.a.info(t)['plus']);self.now+=10
        self.assertFalse(self.a.info(t)['plus'])
        self.assertIsNone(self.a.read(t)['backup'])

    def test_secrets_not_stored_in_plaintext(self):
        t=self.login();row=self.a.db.execute('SELECT digest FROM sessions').fetchone()[0]
        self.assertNotEqual(row,t)
        self.a.issue('b@example.test');row=self.a.db.execute('SELECT digest FROM challenges WHERE email=?',('b@example.test',)).fetchone()[0]
        self.assertNotEqual(row,self.codes['b@example.test'])


if __name__=='__main__':unittest.main()
