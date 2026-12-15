#!/usr/bin/env bash
# Roda o Gradle e repete somente quando a falha e de rede ao baixar
# dependencia, como o 429 do Maven Central que derrubou a Build #291.
# Erro de compilacao ou de codigo nao repete, falha na hora.
set -uo pipefail

tentativa=1
maximo=3
while true; do
  log="$(mktemp)"
  "$@" 2>&1 | tee "$log"
  codigo=${PIPESTATUS[0]}
  if [ "$codigo" -eq 0 ]; then
    rm -f "$log"
    exit 0
  fi
  if [ "$tentativa" -ge "$maximo" ]; then
    rm -f "$log"
    exit "$codigo"
  fi
  if ! grep -qE "status code 429|Too Many Requests|Could not GET|Could not resolve|Connection reset|Read timed out" "$log"; then
    rm -f "$log"
    exit "$codigo"
  fi
  espera=$((tentativa * 45))
  echo "Falha de rede ao baixar dependencia, repetindo em ${espera}s, tentativa $((tentativa + 1)) de ${maximo}."
  rm -f "$log"
  sleep "$espera"
  tentativa=$((tentativa + 1))
done
