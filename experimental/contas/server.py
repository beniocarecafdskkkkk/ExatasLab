"""Protótipo LOCAL de contas. Não expor à internet nem usar com dados reais."""
import hashlib
import hmac
import json
import os
from urllib.parse import urlsplit
from mailer import ResendMailer, SMTPMailer, normalize_email
import re
import secrets
import sqlite3
import time
import uuid
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

MAX_BODY = 5_100_000


class Failure(Exception):
    def __init__(self, status, message):
        self.status, self.message = status, message


def canonical(value):
    return json.dumps(value, sort_keys=True, separators=(',', ':'), ensure_ascii=False, allow_nan=False)


class Accounts:
    def __init__(self, path, deliver, clock=time.time, *, real_email=False, secret=None):
        if real_email and (not isinstance(secret,str) or len(secret)<64):
            raise ValueError("Modo SMTP exige EXATASLAB_AUTH_SECRET com pelo menos 64 caracteres aleatórios.")
        self.real_email = real_email
        self.db = sqlite3.connect(path, isolation_level=None)
        self.db.execute('PRAGMA foreign_keys=ON')
        self.deliver, self.clock = deliver, clock
        self.db.executescript('''
          CREATE TABLE IF NOT EXISTS limits (bucket TEXT PRIMARY KEY, start INTEGER, count INTEGER);
          CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY, value TEXT NOT NULL);
          CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL);
          CREATE TABLE IF NOT EXISTS challenges (email TEXT PRIMARY KEY, digest TEXT, expires INTEGER, attempts INTEGER, sent INTEGER);
          CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id), expires INTEGER);
          CREATE TABLE IF NOT EXISTS snapshots (user_id TEXT REFERENCES users(id), revision INTEGER, payload TEXT, created INTEGER, PRIMARY KEY(user_id,revision));
          CREATE TABLE IF NOT EXISTS requests (user_id TEXT REFERENCES users(id), key TEXT, digest TEXT, revision INTEGER, PRIMARY KEY(user_id,key));
          CREATE TABLE IF NOT EXISTS entitlements (user_id TEXT PRIMARY KEY REFERENCES users(id), expires INTEGER);
        ''')
        if secret:
            self.pepper = secret.encode()
        else:
            self.db.execute('INSERT OR IGNORE INTO config VALUES (?,?)', ('pepper', secrets.token_hex(32)))
            self.pepper = self.db.execute('SELECT value FROM config WHERE key=?', ('pepper',)).fetchone()[0].encode()

    def digest(self, text):
        return hmac.new(self.pepper, text.encode(), hashlib.sha256).hexdigest()

    def limit(self, bucket, maximum, window):
        now = int(self.clock())
        bucket = self.digest('limit:'+bucket)
        self.db.execute('DELETE FROM limits WHERE start<?', (now-86400,))
        row = self.db.execute('SELECT start,count FROM limits WHERE bucket=?',(bucket,)).fetchone()
        if row and now-row[0]<window:
            if row[1]>=maximum:
                raise Failure(429, 'Limite temporário atingido. Tente mais tarde.')
            self.db.execute('UPDATE limits SET count=count+1 WHERE bucket=?',(bucket,))
        else:
            self.db.execute('INSERT OR REPLACE INTO limits VALUES (?,?,1)',(bucket,now))

    def email(self, email):
        try:
            normalized = normalize_email(email)
        except ValueError:
            raise Failure(400, 'Informe um endereço de e-mail válido.')
        if not self.real_email and not normalized.endswith('.test'):
            raise Failure(400, 'Use somente um e-mail fictício terminado em .test.')
        if self.real_email and normalized.endswith('.test'):
            raise Failure(400, 'Este endereço é reservado para testes locais.')
        return normalized

    def issue(self, email):
        email = self.email(email)
        now = int(self.clock())
        row = self.db.execute('SELECT sent FROM challenges WHERE email=?', (email,)).fetchone()
        if row and now - row[0] < 60:
            raise Failure(429, 'Aguarde um minuto para solicitar outro código.')
        self.limit('send:'+email,5,3600)
        self.limit('send-global',100,3600)
        code = str(secrets.randbelow(100_000_000)).zfill(8)
        self.db.execute('INSERT OR REPLACE INTO challenges VALUES (?,?,?,?,?)', (email, self.digest(email+':'+code), now+600, 0, now))
        try:
            self.deliver(email, code)
        except Exception:
            # Falha após aceitação SMTP pode ser ambígua: invalidar por segurança.
            self.db.execute('UPDATE challenges SET expires=0 WHERE email=?',(email,))
            raise Failure(503, 'Não foi possível concluir o envio. Aguarde e solicite outro código.')
        return {'message': 'Se o endereço puder receber mensagens, o código chegará em breve. Confira também o spam.' if self.real_email else 'Código de teste disponível no terminal do servidor.'}

    def verify(self, email, code):
        email = self.email(email)
        if not isinstance(code, str) or not re.fullmatch(r'\d{8}', code):
            raise Failure(400, 'Informe um código de oito dígitos.')
        row = self.db.execute('SELECT digest,expires,attempts FROM challenges WHERE email=?', (email,)).fetchone()
        now = int(self.clock())
        if not row or row[1] <= now or row[2] >= 5:
            raise Failure(401, 'Código inválido ou expirado.')
        self.db.execute('UPDATE challenges SET attempts=attempts+1 WHERE email=?', (email,))
        if not hmac.compare_digest(row[0], self.digest(email+':'+code)):
            raise Failure(401, 'Código inválido ou expirado.')
        self.db.execute('BEGIN IMMEDIATE')
        try:
            self.db.execute('DELETE FROM challenges WHERE email=?', (email,))
            self.db.execute('INSERT OR IGNORE INTO users VALUES (?,?)', (str(uuid.uuid4()), email))
            uid = self.db.execute('SELECT id FROM users WHERE email=?', (email,)).fetchone()[0]
            token = secrets.token_urlsafe(32)
            self.db.execute('INSERT INTO sessions VALUES (?,?,?)', (self.digest(token), uid, now+3600))
            self.db.execute('COMMIT')
            return token
        except Exception:
            self.db.execute('ROLLBACK')
            raise

    def user(self, token):
        if not isinstance(token, str):
            raise Failure(401, 'Entre na conta.')
        row = self.db.execute('SELECT user_id FROM sessions WHERE digest=? AND expires>?', (self.digest(token), int(self.clock()))).fetchone()
        if not row:
            raise Failure(401, 'Entre novamente na conta.')
        return row[0]

    def logout(self, token):
        self.db.execute('DELETE FROM sessions WHERE digest=?', (self.digest(token),))

    def info(self, token):
        uid = self.user(token)
        row = self.db.execute('SELECT expires FROM entitlements WHERE user_id=?', (uid,)).fetchone()
        return {'id': uid, 'plus': bool(row and row[0] > self.clock()), 'expiresAt': row[0] if row else None}

    def read(self, token, revision=None):
        uid = self.user(token)
        if revision is None:
            row = self.db.execute('SELECT revision,payload FROM snapshots WHERE user_id=? ORDER BY revision DESC LIMIT 1', (uid,)).fetchone()
        else:
            row = self.db.execute('SELECT revision,payload FROM snapshots WHERE user_id=? AND revision=?', (uid, revision)).fetchone()
            if not row:
                raise Failure(404, 'Versão não encontrada nesta conta.')
        return {'revision': row[0], 'backup': json.loads(row[1])} if row else {'revision': 0, 'backup': None}

    def save(self, token, backup, base, key):
        uid = self.user(token)
        if type(base) is not int or base < 0 or not isinstance(key, str) or not re.fullmatch(r'[a-zA-Z0-9_-]{8,80}', key):
            raise Failure(400, 'Versão ou identificador da operação inválido.')
        if not isinstance(backup, dict) or backup.get('app') != 'ExatasLab' or type(backup.get('schemaVersion')) is not int or backup['schemaVersion'] != 1:
            raise Failure(400, 'Backup ExatasLab versão 1 obrigatório.')
        storage = backup.get('storage')
        if not isinstance(storage, dict) or set(storage) != {'exataslab-study-v3', 'exataslab_erros'} or not isinstance(storage['exataslab-study-v3'], dict) or not isinstance(storage['exataslab_erros'], list):
            raise Failure(400, 'Estrutura do progresso inválida.')
        if set(backup) - {'app','schemaVersion','questionBankRevision','exportedAt','storage'}:
            raise Failure(400, 'Campos desconhecidos no backup.')
        try:
            payload = canonical(backup)
        except (ValueError, TypeError, RecursionError):
            raise Failure(400, 'Backup JSON inválido.')
        if len(payload.encode()) > 5_000_000:
            raise Failure(413, 'Backup excede 5 MB.')
        digest = hashlib.sha256(payload.encode()).hexdigest()
        self.db.execute('BEGIN IMMEDIATE')
        try:
            previous = self.db.execute('SELECT digest,revision FROM requests WHERE user_id=? AND key=?', (uid,key)).fetchone()
            if previous:
                if previous[0] != digest:
                    raise Failure(409, 'Identificador já utilizado com outro conteúdo.')
                result = {'revision': previous[1], 'repeated': True}
            else:
                latest = self.db.execute('SELECT COALESCE(MAX(revision),0) FROM snapshots WHERE user_id=?', (uid,)).fetchone()[0]
                if latest != base:
                    raise Failure(409, 'Há outra versão salva. Baixe-a e revise antes de enviar novamente.')
                revision = latest+1
                self.db.execute('INSERT INTO snapshots VALUES (?,?,?,?)', (uid,revision,payload,int(self.clock())))
                self.db.execute('INSERT INTO requests VALUES (?,?,?,?)', (uid,key,digest,revision))
                result = {'revision': revision, 'repeated': False}
            self.db.execute('COMMIT')
            return result
        except Exception:
            self.db.execute('ROLLBACK')
            raise


def handler(accounts, public_origin=None):
    if accounts.real_email:
        parsed = urlsplit(public_origin or "")
        if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password or parsed.path or parsed.query or parsed.fragment:
            raise ValueError("Modo SMTP exige EXATASLAB_PUBLIC_ORIGIN HTTPS, sem caminho.")
    class Handler(BaseHTTPRequestHandler):
        def setup(self):
            super().setup()
            self.connection.settimeout(10)

        def log_message(self, *_):
            pass  # Não registrar tokens ou dados de estudo.

        def respond(self, status, value, cookie=None):
            raw = json.dumps(value, ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Content-Length', str(len(raw)))
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Content-Type-Options', 'nosniff')
            if cookie:
                self.send_header('Set-Cookie', cookie)
            self.end_headers()
            self.wfile.write(raw)

        def run_request(self):
            origin = public_origin or 'http://127.0.0.1:'+str(self.server.server_port)
            host = urlsplit(origin).netloc
            secure = '; Secure' if accounts.real_email else ''
            if self.headers.get('Host') != host:
                raise Failure(403, 'Host não permitido.')
            if self.command == 'GET' and self.path == '/':
                html = Path(__file__).with_name('index.html').read_text()
                if accounts.real_email:
                    html = html.replace('Laboratório local: use contas e backups fictícios. Não envia e-mails, não recebe pagamentos e não modifica o progresso do aplicativo.', 'Ambiente de avaliação com envio por e-mail. Use somente contas autorizadas para o piloto e backups fictícios.')
                    html = html.replace('E-mail fictício','E-mail').replace('value="aluno@exemplo.test"','placeholder="voce@dominio.com"').replace('Código exibido no terminal','Código recebido por e-mail').replace('Entrar na conta de teste','Entrar na conta')
                raw = html.encode()
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Cache-Control', 'no-store')
                self.send_header('Content-Security-Policy', "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
                self.end_headers()
                self.wfile.write(raw)
                return
            cookie = SimpleCookie()
            cookie.load(self.headers.get('Cookie',''))
            token = cookie['session'].value if 'session' in cookie else ''
            if self.command == 'GET':
                if self.path == '/api/me':
                    return self.respond(200, accounts.info(token))
                if self.path == '/api/progress':
                    return self.respond(200, accounts.read(token))
                match = re.fullmatch(r'/api/progress/(\d+)', self.path)
                if match:
                    return self.respond(200, accounts.read(token, int(match[1])))
                raise Failure(404, 'Rota não encontrada.')
            if self.headers.get('Origin') != origin or self.headers.get('X-ExatasLab') != 'local-demo' or self.headers.get('Content-Type') != 'application/json':
                raise Failure(403, 'Origem ou formato não permitido.')
            try:
                length = int(self.headers.get('Content-Length','0'))
            except ValueError:
                raise Failure(400, 'Tamanho inválido.')
            if length <= 0 or length > MAX_BODY:
                raise Failure(413, 'Requisição fora do limite.')
            try:
                data = json.loads(self.rfile.read(length), parse_constant=lambda _: (_ for _ in ()).throw(ValueError()))
            except (ValueError, RecursionError):
                raise Failure(400, 'JSON inválido.')
            if not isinstance(data, dict):
                raise Failure(400, 'Objeto JSON obrigatório.')
            if self.path.startswith('/api/login/'):
                accounts.limit('login-ip:'+self.client_address[0],30,600)
            if self.path == '/api/login/request':
                return self.respond(200, accounts.issue(data.get('email')))
            if self.path == '/api/login/verify':
                new = accounts.verify(data.get('email'), data.get('code'))
                return self.respond(200, {'ok':True}, 'session='+new+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600'+secure)
            if self.path == '/api/logout':
                accounts.logout(token)
                return self.respond(200, {'ok':True}, 'session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'+secure)
            if self.path == '/api/progress':
                return self.respond(200, accounts.save(token,data.get('backup'),data.get('baseRevision'),data.get('requestId')))
            raise Failure(404, 'Rota não encontrada.')

        def do_GET(self):
            try:
                self.run_request()
            except Failure as error:
                self.respond(error.status, {'error':error.message})
            except Exception:
                self.respond(500, {'error':'Falha interna; nenhum detalhe sensível foi retornado.'})

        do_POST = do_GET

    return Handler


if __name__ == '__main__':
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8788)
    parser.add_argument('--db', default=str(Path(__file__).with_name('contas-demo.sqlite3')))
    parser.add_argument('--email-mode',choices=['console','smtp','resend'],default='console')
    args = parser.parse_args()
    real = args.email_mode in ('smtp','resend')
    os.umask(0o077)
    try:
        deliver = ResendMailer() if args.email_mode=='resend' else SMTPMailer() if args.email_mode=='smtp' else lambda email,code: print(f'[SOMENTE TESTE] {email}: {code}', flush=True)
        accounts = Accounts(args.db,deliver,real_email=real,secret=os.environ.get('EXATASLAB_AUTH_SECRET') if real else None)
        origin = os.environ.get('EXATASLAB_PUBLIC_ORIGIN') if real else None
        server = HTTPServer(('127.0.0.1',args.port),handler(accounts,origin))
    except (ValueError,OSError):
        parser.exit(2,'Configuração inválida ou serviço indisponível. Consulte SMTP.md; credenciais não serão exibidas.\n')
    server.timeout = 10
    print(f'PILOTO SMTP — acesso somente pelo proxy HTTPS configurado.' if real else f'DEMO LOCAL — use dados fictícios. Abra http://127.0.0.1:{server.server_port}', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        accounts.db.close()
