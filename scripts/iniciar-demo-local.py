#!/usr/bin/env python3
"""Servidor de revisao local: somente 127.0.0.1, nunca publica no Cloudflare."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        print("[demo] " + fmt % args)


def make_server(site: Path, preferred_port: int = 8765, port_choices: int = 20):
    site = Path(site).resolve()
    if not (site / "index.html").is_file() or not (site / "app" / "index.html").is_file():
        raise FileNotFoundError("Extraia o ZIP inteiro: faltam site/index.html ou site/app/index.html.")
    handler = partial(QuietHandler, directory=str(site))
    for port in range(preferred_port, preferred_port + port_choices):
        try:
            return ThreadingHTTPServer(("127.0.0.1", port), handler)
        except OSError as exc:
            # Uma porta ocupada nunca deve fazer abrir a demo de outra aplicacao.
            if exc.errno not in (13, 98, 48, 10048):
                raise
    # Ultimo recurso: uma porta livre do sistema; o endereco real sera exibido.
    return ThreadingHTTPServer(("127.0.0.1", 0), handler)


def main(argv=None):
    parser = argparse.ArgumentParser(description="Abrir ExatasLab DEMO no computador")
    parser.add_argument("--sem-navegador", action="store_true", help="Nao abrir o browser")
    args = parser.parse_args(argv)
    try:
        server = make_server(ROOT / "site")
    except (FileNotFoundError, OSError) as exc:
        print(f"Erro ao iniciar a demo: {exc}", file=sys.stderr)
        return 1
    url = f"http://127.0.0.1:{server.server_port}/app/"
    print(f"ExatasLab DEMO local: {url}", flush=True)
    print("Esta versao NAO publica alteracoes. Use Ctrl+C para encerrar.", flush=True)
    try:
        if not args.sem_navegador:
            try:
                subprocess.Popen(["xdg-open", url], stdin=subprocess.DEVNULL,
                                 stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            except FileNotFoundError:
                print("Abra o endereco acima manualmente no seu navegador.", flush=True)
        with server:
            server.serve_forever(poll_interval=0.2)
    except KeyboardInterrupt:
        print("\nDemo encerrada.", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
