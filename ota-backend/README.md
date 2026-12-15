# Backend de atualização sem loja do Vacatio

Backend próprio na VPS Oracle, aprovado pelo Mason em 2026-12-14. Sem
serviço pago e sem domínio novo: usa o endereço que já existe,
`api.vacatio.com.br`, com uma rota estática `/ota/` servida pelo Caddy
que já roda na VPS.

## Como funciona para a pessoa

Ao abrir o aplicativo, ele pergunta em segundo plano se há conteúdo web
mais novo em `https://api.vacatio.com.br/ota/manifest.json`. Se houver,
baixa quieto, confere o checksum SHA-256 e deixa pronto para a próxima
abertura. Nada muda no meio do uso. Se o pacote novo não abrir bem, o
plugin volta sozinho ao pacote anterior, porque o `notifyAppReady` do
boot não confirma a abertura.

Quem está em versão antiga do aplicativo, sem o plugin, não é afetado:
continua como está até atualizar pela loja uma vez. A partir da primeira
versão com o plugin, correções de tela e lógica web chegam sem loja.
Peça nativa nova, plugin novo e permissão nova continuam pela loja.

## O que falta subir na VPS, uma vez só

SSH para a VPS foi recusado a partir do ambiente do Muse, então este
passo é manual, no terminal da VPS:

```bash
sudo mkdir -p /srv/vacatio-ota/bundles
sudo chown -R ubuntu:ubuntu /srv/vacatio-ota
```

No Caddyfile do `api.vacatio.com.br`, antes do proxy para o Supabase,
acrescentar a rota estática:

```caddyfile
handle /ota/* {
    root * /srv/vacatio-ota
    uri strip_prefix /ota
    header Cache-Control "no-store"
    file_server
}
```

Recarregar o Caddy do jeito que ele já roda na VPS e conferir:

```bash
curl -i https://api.vacatio.com.br/ota/manifest.json
```

Antes da primeira publicação o manifesto ainda não existe e o 404 é
esperado. O aplicativo trata 404 como nenhuma atualização e segue normal.

## Como publicar uma atualização

1. Build web do aplicativo.
2. `node scripts/ota-publicar.mjs 3.0.5`, trocando pela versão nova.
3. Enviar o pacote e depois o manifesto com os comandos `scp` que o
   script imprime. Manifesto sempre por último, para ninguém baixar
   pacote pela metade.
4. Conferir o manifesto no ar com o `curl` que o script imprime.
5. Abrir o aplicativo duas vezes num aparelho de teste: a primeira baixa,
   a segunda já abre na versão nova.

## Como voltar atrás se der errado

- Pacote que não abre: volta sozinho no aparelho, sem ação.
- Pacote que abre mas está errado: reenviar o `manifest.json` anterior,
  apontando para o pacote anterior, que continua em
  `/srv/vacatio-ota/bundles/`. Na abertura seguinte todo mundo volta.
- Nunca apagar pacote antigo da VPS enquanto ele for a volta atrás.
