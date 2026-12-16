#!/usr/bin/env bash
# Roda o Gradle e repete somente quando a falha e de rede ao baixar
# dependencia, como o 429 do Maven Central que derrubou as Builds #291 e #414.
# Na #414 o 429 durou mais que as 3 tentativas com espera curta, entao
# agora sao 5 tentativas com espera dobrando a cada vez.
# Erro de compilacao ou de codigo nao repete, falha na hora.
set -uo pipefail

tentativa=1
maximo=5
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
  espera=$((45 * (2 ** (tentativa - 1))))
  echo "Falha de rede ao baixar dependencia, repetindo em ${espera}s, tentativa $((tentativa + 1)) de ${maximo}."
  rm -f "$log"
  sleep "$espera"
  tentativa=$((tentativa + 1))
done
