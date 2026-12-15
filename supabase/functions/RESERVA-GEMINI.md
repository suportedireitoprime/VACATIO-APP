# Gemini Reserva no mentor-chat e gerar-resumo

As duas funcoes chamam o helper `_shared/gemini-reserva.ts`: principal
Gemini direto com a chave do ambiente da VPS e, em cota esgotada, a
mesma chamada refeita em `gemini/gemini-2.5-flash` pelo OmniRoute,
conexao Gemini Reserva. Nenhuma chave no repositorio nem no cliente.

## Passo na VPS, uma vez

O SSH daqui e recusado, entao publicar e manual no terminal da VPS:

1. Backup das funcoes atuais antes de trocar qualquer arquivo.
2. Copiar `_shared/gemini-reserva.ts`, `mentor-chat/index.ts` e
   `gerar-resumo/index.ts` para a pasta de funcoes do Supabase
   self-hosted, conferindo o que a versao atual faz a mais, como
   persistencia de conversa e anexo, e reaplicando o helper nela se
   houver diferenca.
3. Conferir no ambiente das funcoes: `GEMINI_API_KEY` presente e,
   se o OmniRoute exigir, `OMNIROUTE_API_KEY`. `OMNIROUTE_URL` e
   opcional, o padrao aponta para a VPS.
4. Reiniciar o conteiner de funcoes.
5. Testar Mentor logado e gerar-resumo com artigo real. So depois
   disso a reserva esta ativa nas duas.
