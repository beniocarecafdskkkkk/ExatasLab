"""Testes de servidor de DEMO sem navegador, sem rede externa e sem dados reais."""
import importlib.util
from pathlib import Path
from socket import socket
from tempfile import TemporaryDirectory
import threading
import unittest
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('local_demo', ROOT / 'scripts' / 'iniciar-demo-local.py')
demo = importlib.util.module_from_spec(spec)
spec.loader.exec_module(demo)


class LocalDemoTests(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.site = Path(self.temp.name)
        (self.site / 'app').mkdir()
        (self.site / 'index.html').write_text('PAGINA DE DIVULGACAO', encoding='utf-8')
        (self.site / 'app' / 'index.html').write_text('APP DE TESTE', encoding='utf-8')

    def tearDown(self):
        self.temp.cleanup()

    def test_servidor_somente_local_e_rotas(self):
        server = demo.make_server(self.site, preferred_port=0, port_choices=1)
        self.assertEqual(server.server_address[0], '127.0.0.1')
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            base = f'http://127.0.0.1:{server.server_port}'
            with urlopen(base + '/', timeout=5) as reply:
                self.assertIn('PAGINA DE DIVULGACAO', reply.read().decode())
            with urlopen(base + '/app/', timeout=5) as reply:
                self.assertIn('APP DE TESTE', reply.read().decode())
        finally:
            server.shutdown()
            server.server_close()
            worker.join(timeout=5)

    def test_porta_ocupada_nao_abre_servico_alheio(self):
        with socket() as occupied:
            occupied.bind(('127.0.0.1', 0))
            occupied.listen(1)
            in_use = occupied.getsockname()[1]
            server = demo.make_server(self.site, preferred_port=in_use, port_choices=1)
            try:
                self.assertNotEqual(server.server_port, in_use)
                self.assertEqual(server.server_address[0], '127.0.0.1')
            finally:
                server.server_close()

    def test_zip_incompleto_e_rejeitado(self):
        (self.site / 'app' / 'index.html').unlink()
        with self.assertRaises(FileNotFoundError):
            demo.make_server(self.site)


if __name__ == '__main__':
    unittest.main()
