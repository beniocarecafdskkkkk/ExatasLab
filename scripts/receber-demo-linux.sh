#!/usr/bin/env bash
# Busca APENAS uma demo aprovada pelos testes do HEAD atual do desenvolvimento.
# NUNCA faz deploy ou modifica a branch de publicacao.
set -euo pipefail

REPO="beniocarecafdskkkkk/ExatasLab"
BRANCH="desenvolvimento/exataslab-4-0"
WORKFLOW="demo-review.yml"
ARTIFACT="ExatasLab-DEMO-para-aprovar"
DOWNLOADS="${HOME}/Downloads/ExatasLab-Demos"
STORE="${HOME}/.local/share/exataslab"
USER_UNITS="${HOME}/.config/systemd/user"

check_gh() {
  if ! command -v gh >/dev/null 2>&1; then
    echo "Instale o GitHub CLI: sudo apt update && sudo apt install gh" >&2
    return 1
  fi
  if ! gh auth status -h github.com >/dev/null 2>&1; then
    echo "Entre na sua conta GitHub: gh auth login" >&2
    return 1
  fi
}
current_head() {
  gh api "repos/$REPO/branches/$BRANCH" --jq '.commit.sha'
}
verify_manifest() {
  local folder="$1" expected="$2"
  [[ -s "$folder/VERSION.json" && -s "$folder/SHA256SUMS.txt" ]] || return 1
  python3 - "$folder/VERSION.json" "$expected" "$BRANCH" <<'PY'
import json,sys
from pathlib import Path
try:
    data=json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
    assert data.get('commit') == sys.argv[2]
    assert data.get('branch') == sys.argv[3]
    assert data.get('release') in ('4.0.1-demo', '4.0.2-demo', '4.0.3-demo')
    assert data.get('approved') is False
except (AssertionError, ValueError, OSError) as err:
    print(f'Manifesto invalido: {err}',file=sys.stderr)
    sys.exit(1)
PY
  (cd "$folder" && sha256sum --check --status SHA256SUMS.txt)
  [[ -s "$folder/site/index.html" && -s "$folder/site/app/index.html" && -s "$folder/RELATORIO-DA-VERSAO.txt" ]]
}

download_latest() {
  check_gh || return 1
  if ! command -v python3 >/dev/null 2>&1 || ! command -v sha256sum >/dev/null 2>&1; then
    echo "Necessarios: Python 3 e sha256sum." >&2
    return 1
  fi
  mkdir -p "$DOWNLOADS"
  local head run_id destination tmp latest_head
  head="$(current_head)"
  if [[ ! "$head" =~ ^[a-f0-9]{40}$ ]]; then
    echo "Nao foi possivel confirmar o SHA da branch de desenvolvimento." >&2
    return 1
  fi
  run_id="$(gh run list --repo "$REPO" --workflow "$WORKFLOW" --branch "$BRANCH" \
    --status success --limit 50 --json databaseId,headSha \
    --jq "[.[] | select(.headSha == \"$head\")][0].databaseId")"
  if [[ -z "$run_id" || "$run_id" == "null" ]]; then
    echo "Ainda nao existe demo com testes verdes para o commit atual: $head"
    echo "Nao vou baixar uma versao antiga. Confira o GitHub Actions."
    return 0
  fi
  if [[ ! "$run_id" =~ ^[0-9]+$ ]]; then
    echo "Identificador de execucao invalido: $run_id" >&2
    return 1
  fi
  destination="$DOWNLOADS/$run_id"
  if [[ -e "$destination" ]]; then
    if verify_manifest "$destination" "$head"; then
      echo "Esta demo ja esta no computador: $destination"
      return 0
    fi
    echo "A pasta '$destination' existe, mas nao passou na verificacao. Nao sera substituida." >&2
    return 1
  fi
  tmp="$(mktemp -d "$DOWNLOADS/.recebendo.XXXXXXXX")"
  if ! gh run download "$run_id" --repo "$REPO" --name "$ARTIFACT" --dir "$tmp"; then
    rm -rf -- "$tmp"
    echo "Nao foi possivel receber a demo. Nada foi publicado." >&2
    return 1
  fi
  if ! verify_manifest "$tmp" "$head"; then
    rm -rf -- "$tmp"
    echo "A demo nao corresponde ao HEAD ou falhou na verificacao de integridade." >&2
    return 1
  fi
  latest_head="$(current_head)"
  if [[ "$latest_head" != "$head" ]]; then
    rm -rf -- "$tmp"
    echo "O codigo mudou durante o download. Aguarde a demo do novo commit." >&2
    return 0
  fi
  mv -- "$tmp" "$destination"
  echo "Nova demo para vistoria: $destination"
  echo "Para abrir: cd '$destination' && bash INICIAR-DEMO-LINUX.sh"
  if command -v notify-send >/dev/null 2>&1; then
    notify-send "ExatasLab 4.0.1" "Nova demo para vistoria em Downloads/ExatasLab-Demos" >/dev/null 2>&1 || true
  fi
}

install_timer() {
  check_gh || return 1
  if ! command -v systemctl >/dev/null 2>&1; then
    echo "Systemd nao encontrado. Use --buscar para baixar manualmente." >&2
    return 1
  fi
  mkdir -p "$STORE" "$USER_UNITS"
  local target="$STORE/receber-demo-linux.sh"
  if [[ "$(realpath -- "$0")" != "$(realpath -m -- "$target")" ]]; then
    cp -- "$0" "$target"
  fi
  chmod 700 "$target"
  cat > "$USER_UNITS/exataslab-demo.service" <<'SERVICE'
[Unit]
Description=Baixar demo ExatasLab do commit atual (sem publicar)

[Service]
Type=oneshot
ExecStart=/usr/bin/env bash %h/.local/share/exataslab/receber-demo-linux.sh --buscar
SERVICE
  cat > "$USER_UNITS/exataslab-demo.timer" <<'TIMER'
[Unit]
Description=Verificar nova demo ExatasLab a cada 30 minutos

[Timer]
OnStartupSec=2min
OnUnitActiveSec=30min
Unit=exataslab-demo.service

[Install]
WantedBy=timers.target
TIMER
  systemctl --user daemon-reload
  systemctl --user enable --now exataslab-demo.timer
  echo "Receptor ativado. Nao publica e nao executa a demo automaticamente."
  echo "Pasta: $DOWNLOADS"
  download_latest
}

uninstall_timer() {
  if command -v systemctl >/dev/null 2>&1; then
    systemctl --user disable --now exataslab-demo.timer >/dev/null 2>&1 || true
  fi
  rm -f -- "$USER_UNITS/exataslab-demo.timer" "$USER_UNITS/exataslab-demo.service" "$STORE/receber-demo-linux.sh"
  if command -v systemctl >/dev/null 2>&1; then
    systemctl --user daemon-reload || true
  fi
  echo "Recebimento automatico desativado. As demos baixadas foram preservadas."
}

case "${1:---ajuda}" in
  --instalar) install_timer ;;
  --buscar) download_latest ;;
  --desativar) uninstall_timer ;;
  --status)
    if command -v systemctl >/dev/null 2>&1; then
      systemctl --user status exataslab-demo.timer --no-pager || true
    fi
    echo "Demos ficam em: $DOWNLOADS"
    ;;
  *)
    printf '%s\n' 'Uso:' \
      '  bash RECEBER-DEMO-LINUX.sh --instalar   (ativa busca periodica; precisa gh auth login)' \
      '  bash RECEBER-DEMO-LINUX.sh --buscar     (baixa ultima demo do commit atual)' \
      '  bash RECEBER-DEMO-LINUX.sh --status    (exibe o agendamento)' \
      '  bash RECEBER-DEMO-LINUX.sh --desativar (para a busca sem apagar demos)'
    ;;
esac
