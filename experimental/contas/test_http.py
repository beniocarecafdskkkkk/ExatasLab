import http.client
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class HTTPTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.proc=subprocess.Popen([sys.executable,'-u',str(Path(__file__).with_name('server.py')),'--port','0','--db',str(Path(self.tmp.name)/'db')],stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
        line=self.proc.stdout.readline()
        self.port=int(line.strip().rsplit(':',1)[1])
        self.origin='http://127.0.0.1:'+str(self.port)

    def tearDown(self):
        self.proc.terminate();self.proc.wait(timeout=5)
        self.proc.stdout.close();self.proc.stderr.close();self.tmp.cleanup()

    def req(self,method,path,data=None,cookie=None,extra=None):
        c=http.client.HTTPConnection('127.0.0.1',self.port,timeout=5)
        headers={'Origin':self.origin,'X-ExatasLab':'local-demo','Content-Type':'application/json'}
        if cookie:headers['Cookie']=cookie
        headers.update(extra or {})
        c.request(method,path,body=json.dumps(data) if data is not None else None,headers=headers)
        r=c.getresponse();body=r.read();result=(r.status,dict(r.getheaders()),body);c.close();return result

    def test_http_login_upload_download_logout(self):
        self.assertEqual(self.req('GET','/api/progress')[0],401)
        self.assertEqual(self.req('POST','/api/login/request',{'email':'test@example.test'})[0],200)
        code=self.proc.stdout.readline().strip().rsplit(': ',1)[1]
        status,headers,_=self.req('POST','/api/login/verify',{'email':'test@example.test','code':code})
        self.assertEqual(status,200)
        self.assertIn('HttpOnly',headers['Set-Cookie']);self.assertIn('SameSite=Strict',headers['Set-Cookie'])
        cookie=headers['Set-Cookie'].split(';')[0]
        backup={'app':'ExatasLab','schemaVersion':1,'storage':{'exataslab-study-v3':{'xp':25},'exataslab_erros':[]}}
        payload={'backup':backup,'baseRevision':0,'requestId':'http_request_001'}
        self.assertEqual(self.req('POST','/api/progress',payload,cookie)[0],200)
        self.assertEqual(json.loads(self.req('GET','/api/progress',cookie=cookie)[2])['backup'],backup)
        self.assertEqual(self.req('GET','/api/progress/1',cookie=cookie)[0],200)
        self.assertEqual(self.req('POST','/api/logout',{},cookie)[0],200)
        self.assertEqual(self.req('GET','/api/me',cookie=cookie)[0],401)

    def test_reject_foreign_origin_host_and_json_shape(self):
        self.assertEqual(self.req('POST','/api/login/request',{},extra={'Origin':'https://attacker.invalid'})[0],403)
        self.assertEqual(self.req('GET','/',extra={'Host':'attacker.invalid'})[0],403)
        self.assertEqual(self.req('POST','/api/login/request',[])[0],400)
        self.assertEqual(self.req('GET','/api/progress?user_id=another')[0],404)

    def test_ui_is_served_with_no_store_and_frame_protection(self):
        status,headers,body=self.req('GET','/')
        self.assertEqual(status,200);self.assertIn(b'ExatasLab',body)
        self.assertEqual(headers['Cache-Control'],'no-store')
        self.assertIn("frame-ancestors 'none'",headers['Content-Security-Policy'])


if __name__=='__main__':unittest.main()
