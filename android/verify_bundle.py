#!/usr/bin/env python3
"""Verificações estáticas do pacote web incluído no APK (não substitui teste Android)."""
from pathlib import Path
import json
import re
import sys
import xml.etree.ElementTree as ET

BASE = Path(__file__).resolve().parent
ASSETS = BASE / "app" / "src" / "main" / "assets"
MAIN = ASSETS / "index.html"

def ensure(condition, message):
    if not condition:
        raise SystemExit("ERRO: " + message)

ensure(MAIN.is_file(), "index.html não foi copiado para o pacote Android")
html = MAIN.read_text(encoding="utf-8")
ensure('<html' in html.lower(), "index.html parece inválido")
ensure('exataslab-study-v3' in html, "chave original de progresso ausente")
ensure('navigator.serviceWorker.register("./sw.js")' not in html,
       "registro de service worker não foi removido do pacote Android")

local_resources = re.findall(r'(?:src|href)\s*=\s*["\'](\./[^"\']+)["\']', html)
for resource in local_resources:
    ensure((ASSETS / resource[2:].split("?", 1)[0]).is_file(),
           f"recurso referenciado no HTML está ausente: {resource}")

for filename in ("manifest.webmanifest", "icons/icon.svg"):
    ensure((ASSETS / filename).is_file(), f"arquivo obrigatório ausente: {filename}")

manifest = json.loads((ASSETS / "manifest.webmanifest").read_text(encoding="utf-8"))
ensure(manifest.get("name") == "ExatasLab", "manifesto inesperado")

android_manifest = BASE / "app" / "src" / "main" / "AndroidManifest.xml"
root = ET.parse(android_manifest).getroot()
ns = "{http://schemas.android.com/apk/res/android}"
application = root.find("application")
ensure(application is not None, "AndroidManifest.xml sem application")
ensure(application.get(ns + "usesCleartextTraffic") == "false",
       "Android precisa bloquear tráfego HTTP não criptografado")
ensure(application.get(ns + "allowBackup") == "false",
       "rever política de backup antes de habilitar backup automático")
ensure((BASE / "app/src/main/res/drawable/ic_exataslab.xml").is_file(),
       "ícone vetorial do APK ausente")

print(f"Verificação estática aprovada: {len(local_resources)} referências locais, "
      "manifesto e configurações Android.")
