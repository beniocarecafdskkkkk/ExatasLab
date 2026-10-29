#!/usr/bin/env bash
# Abre a DEMO localmente; NAO publica alteracoes e NAO instala o APK.
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 nao encontrado. Instale python3 para visualizar a demo."
  exit 1
fi
if [ ! -s site/index.html ] || [ ! -s site/app/index.html ]; then
  echo "Arquivos da demo incompletos. Extraia o ZIP inteiro antes de iniciar."
  exit 1
fi
url="http://127.0.0.1:8765/"
echo "Abrindo ExatasLab DEMO em: $url"
echo "Esta versao roda SOMENTE no computador. Aperte Ctrl+C para encerrar."
python3 -m http.server 8765 --bind 127.0.0.1 --directory site &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
sleep 2
if command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$url" >/dev/null 2>&1 || true
fi
wait "$server_pid"
