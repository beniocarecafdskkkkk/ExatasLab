#!/usr/bin/env bash
# Recebe demos verificadas do GitHub Actions no Pop!_OS, sem publicar nada.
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
    echo "Instale o GitHub CLI: sudo apt update && sudo apt install gh"
    echo "Depois execute: gh auth login"
    return 1
  fi
  if ! gh auth status -h github.com >/dev/null 2>&1; then
    echo "Entre na sua conta GitHub primeiro: gh auth login"
    return 1
  fi
}

download_latest() {
  check_gh || return 1
  mkdir -p "$DOWNLOADS"
  local run_id destination tmp
  run_id="$(gh run list --repo "$REPO" --workflow "$WORKFLOW" --branch "$BRANCH" --status success --limit 1 --json databaseId --jq '.[0].databaseId')"
  if [[ -z "$run_id" || "$run_id" == "null" ]]; then
    echo "Nenhuma demo pronta ainda. Confira o GitHub Actions."
    return 0
  fi
  destination="$DOWNLOADS/${run_id}"
  if [[ -s "$destination/site/index.html" && -s "$destination/RELATORIO-DA-VERSAO.txt" ]]; then
    echo "Esta demo ja foi recebida em $destination"
    return 0
  fi
  tmp="$(mktemp -d "$DOWNLOADS/.recebendo.XXXXXXXX")"
  if ! gh run download "$run_id" --repo "$REPO" --name "$ARTIFACT" --dir "$tmp"; then
    rm -rf -- "$tmp"
    echo "Falha ao baixar a demo. O site publico nao foi alterado."
    return 1
  fi
  if [[ ! -s "$tmp/site/index.html" || ! -s "$tmp/app/index.html" && ! -s "$tmp/site/app/index.html" ]]; then
    rm -rf -- "$tmp"
    echo "Pacote incompleto. Nenhum arquivo substituido."
    return 1
  fi
  mv -- "$tmp" "$destination"
  echo "Nova DEMO recebida: $destination"
  echo "Para abrir: cd '$destination' && bash INICIAR-DEMO-LINUX.sh"
  if command -v notify-send >/dev/null 2>&1; then
    notify-send "ExatasLab" "Nova demo pronta para revisar na pasta Downloads/ExatasLab-Demos" >/dev/null 2>&1 || true
  fi
}

install_timer() {
  check_gh || return 1
  if ! command -v systemctl >/dev/null 2>&1; then
    echo "Systemd nao encontrado; use o modo --buscar manualmente."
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
Description=Receber nova demo ExatasLab do GitHub

[Service]
Type=oneshot
ExecStart=/usr/bin/env bash %h/.local/share/exataslab/receber-demo-linux.sh --buscar
SERVICE
  cat > "$USER_UNITS/exataslab-demo.timer" <<'TIMER'
[Unit]
Description=Verificar novas demos ExatasLab a cada 30 minutos

[Timer]
OnStartupSec=2min
OnUnitActiveSec=30min
Unit=exataslab-demo.service

[Install]
WantedBy=timers.target
TIMER
  systemctl --user daemon-reload
  systemctl --user enable --now exataslab-demo.timer
  echo "Receptor ativado. Novas demos aprovadas pelos testes chegam automaticamente."
  echo "Pasta de destino: $DOWNLOADS"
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
  echo "Recebimento automatico desativado. Demos baixadas foram preservadas."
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
      '  bash RECEBER-DEMO-LINUX.sh --instalar   (ativa busca automatica a cada 30 minutos)' \
      '  bash RECEBER-DEMO-LINUX.sh --buscar     (baixa a ultima demo agora)' \
      '  bash RECEBER-DEMO-LINUX.sh --status    (mostra o agendamento)' \
      '  bash RECEBER-DEMO-LINUX.sh --desativar (desativa, sem apagar as demos)'
    ;;
esac
