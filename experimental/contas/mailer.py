"""Entrega SMTP com TLS obrigatório. Credenciais somente por ambiente."""
import os
import re
import json
import smtplib
import ssl
import urllib.error
import urllib.request
from email.message import EmailMessage
from email.utils import formatdate, make_msgid


def normalize_email(value):
    if not isinstance(value, str) or any(c in value for c in '\r\n\x00'):
        raise ValueError('E-mail inválido.')
    value = value.strip()
    if len(value) > 254 or value.count('@') != 1:
        raise ValueError('E-mail inválido.')
    local, domain = value.rsplit('@', 1)
    if not 1 <= len(local) <= 64 or not re.fullmatch(r'[A-Za-z0-9._+-]+', local) or local.startswith('.') or local.endswith('.') or '..' in local:
        raise ValueError('Formato de e-mail não suportado.')
    try:
        domain = domain.encode('idna').decode('ascii').lower()
    except UnicodeError:
        raise ValueError('Domínio inválido.')
    labels = domain.split('.')
    if len(labels) < 2 or any(not re.fullmatch(r'[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?', label) for label in labels):
        raise ValueError('Domínio inválido.')
    return local.lower()+'@'+domain


class SMTPMailer:
    def __init__(self, env=None):
        env = os.environ if env is None else env
        required = ['EXATASLAB_SMTP_HOST','EXATASLAB_SMTP_USERNAME','EXATASLAB_SMTP_PASSWORD','EXATASLAB_MAIL_FROM']
        if any(not env.get(key) for key in required):
            raise ValueError('Configuração SMTP incompleta; consulte SMTP.md.')
        self.host = env['EXATASLAB_SMTP_HOST']
        self.username, self.password = env['EXATASLAB_SMTP_USERNAME'], env['EXATASLAB_SMTP_PASSWORD']
        self.sender = normalize_email(env['EXATASLAB_MAIL_FROM'])
        self.mode = env.get('EXATASLAB_SMTP_TLS','starttls')
        if self.mode not in ('starttls','ssl'):
            raise ValueError('SMTP exige starttls ou ssl.')
        self.port = int(env.get('EXATASLAB_SMTP_PORT','465' if self.mode=='ssl' else '587'))
        if not 1 <= self.port <= 65535 or any(c.isspace() for c in self.host):
            raise ValueError('Host ou porta SMTP inválido.')
        self.context = ssl.create_default_context()

    def __call__(self, recipient, code):
        recipient = normalize_email(recipient)
        if recipient.endswith('.test') or not re.fullmatch(r'[0-9]{8}',code):
            raise ValueError('Destino ou código de entrega inválido.')
        message = EmailMessage()
        message['Subject'] = 'Seu código de acesso ao ExatasLab'
        message['From'] = self.sender
        message['To'] = recipient
        message['Date'] = formatdate(localtime=False)
        message['Message-ID'] = make_msgid(domain=self.sender.rsplit('@',1)[1])
        message.set_content(f'Seu código de acesso ao ExatasLab é: {code}\n\nEle expira em 10 minutos e só pode ser usado uma vez.\nNão compartilhe este código. Se você não solicitou acesso, ignore esta mensagem.\n')
        factory = smtplib.SMTP_SSL if self.mode=='ssl' else smtplib.SMTP
        kwargs = {'timeout':10}
        if self.mode=='ssl':
            kwargs['context'] = self.context
        with factory(self.host,self.port,**kwargs) as smtp:
            if self.mode=='starttls':
                smtp.ehlo()
                smtp.starttls(context=self.context)
                smtp.ehlo()
            smtp.login(self.username,self.password)
            refused = smtp.send_message(message,from_addr=self.sender,to_addrs=[recipient])
            if refused:
                raise smtplib.SMTPException('Destinatário recusado.')


class ResendMailer:
    """Entrega pela API HTTPS do Resend. A chave existe somente no servidor."""
    ENDPOINT = 'https://api.resend.com/emails'

    def __init__(self, env=None, opener=urllib.request.urlopen):
        env = os.environ if env is None else env
        self.api_key = env.get('EXATASLAB_RESEND_API_KEY', '')
        if not re.fullmatch(r're_[A-Za-z0-9_-]{20,}', self.api_key):
            raise ValueError('Chave da API do Resend ausente ou inválida; consulte SMTP.md.')
        try:
            self.sender = normalize_email(env['EXATASLAB_MAIL_FROM'])
        except (KeyError, ValueError):
            raise ValueError('Remetente inválido ou ausente.')
        self.opener = opener

    def __call__(self, recipient, code):
        recipient = normalize_email(recipient)
        if recipient.endswith('.test') or not re.fullmatch(r'[0-9]{8}', code):
            raise ValueError('Destino ou código de entrega inválido.')
        body = {
            'from': self.sender,
            'to': [recipient],
            'subject': 'Seu código de acesso ao ExatasLab',
            'text': f'Seu código de acesso ao ExatasLab é: {code}\n\nEle expira em 10 minutos e só pode ser usado uma vez.\nNão compartilhe este código. Se você não solicitou acesso, ignore esta mensagem.\n',
        }
        request = urllib.request.Request(
            self.ENDPOINT,
            data=json.dumps(body, ensure_ascii=False).encode(),
            headers={
                'Authorization': 'Bearer '+self.api_key,
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'User-Agent': 'ExatasLab-auth/0.1',
            },
            method='POST',
        )
        try:
            with self.opener(request, timeout=10) as response:
                if not 200 <= response.status < 300:
                    raise RuntimeError('Provedor recusou o envio.')
                result = json.loads(response.read(16_384))
                if not isinstance(result, dict) or not isinstance(result.get('id'), str):
                    raise RuntimeError('Resposta inesperada do provedor.')
        except (urllib.error.URLError, TimeoutError, OSError, ValueError, RuntimeError):
            # Não propaga corpo HTTP, chave ou resposta detalhada do provedor.
            raise RuntimeError('Falha genérica na entrega do código.')
