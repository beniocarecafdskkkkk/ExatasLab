#!/usr/bin/env bash
# ExatasLab DEMO: inicia a versao local SEM instalar APK ou publicar no Cloudflare.
set -euo pipefail
diretorio="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 nao encontrado. Instale python3 para testar a demo." >&2
  exit 1
fi
exec python3 "$diretorio/iniciar-demo-local.py" "$@"
