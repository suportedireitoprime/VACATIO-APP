# Gemini Reserva no mentor-chat e gerar-resumo

As duas funcoes ja chamavam o helper `_shared/geminiFetch.ts`, que tenta
as chaves diretas do Gemini. Agora, com cota esgotada em todas elas, o
helper refaz a chamada em `gemini/gemini-2.5-flash` pelo OmniRoute,
conexao Gemini Reserva, e devolve a resposta no formato que as funcoes
ja leem. Nenhuma chave no repositorio nem no cliente. Em cota esgotada
o Mentor responde em texto, sem actions de ferramenta, em vez de falhar.

## Passo na VPS, uma vez

O SSH daqui e recusado, entao publicar e manual no terminal da VPS:

1. Backup da pasta de funcoes antes de trocar qualquer arquivo.
2. Copiar `_shared/geminiFetch.ts` atualizado para a pasta de funcoes
   do Supabase self-hosted. As funcoes mentor-chat e gerar-resumo nao
   mudam.
3. Conferir no ambiente das funcoes: `GEMINI_API_KEY` presente e, se o
   OmniRoute exigir, `OMNIROUTE_API_KEY`. `OMNIROUTE_URL` e opcional, o
   padrao aponta para a VPS.
4. Reiniciar o conteiner de funcoes.
5. Testar Mentor logado e gerar-resumo com artigo real. So depois
   disso a reserva esta ativa nas duas.
