# Regras para o Assistente (Agent)

- Toda vez que você fizer uma alteração de código ou modificação no projeto, você **deve** fazer um commit automático das suas mudanças e enviá-las para o GitHub (`git add .`, `git commit -m "..."`, `git push`).
- Isso garante que qualquer nova build (ou o GitHub Actions) sempre terá o código mais recente disponível.
- Não pergunte antes de fazer o commit se você acabou de finalizar um bloco lógico de alterações solicitadas pelo usuário. Simplesmente faça o commit e o push e avise o usuário que as alterações já estão no GitHub.
- Toda vez que você for implementar uma alteração de código ou nova funcionalidade, **pesquise na internet antes**. Busque por documentações oficiais atualizadas, boas práticas ou sugestões mais modernas para a tarefa em questão. Se encontrar algo mais recente ou adequado, você deve sugerir ou aplicar na solução.
- Quando houver um problema grave (ex: crash fatal, erro de compilação bloqueante), pesquise a causa raiz na internet e leia a documentação das bibliotecas/plataformas envolvidas antes de fazer tentativas cegas de correção.
- **Cabeçalho fixo global:** Todo cabeçalho de página com botão de voltar deve permanecer fixo (`sticky top-0 z-40`) quando o usuário rolar a tela; nunca use `overflow-x-hidden` em containers raiz (`<main>`, `body`, `#root`) — use `overflow-x-clip` para não quebrar `position: sticky`.

- **Arrastar para rolar no desktop, regra global:** toda fileira ou carrossel horizontal rolavel, chips, abas, incisos e capas, arrasta com o mouse no desktop, inclusive comecando em cima de botao ou link. Isso vive em `src/lib/enableMouseDragScroll.ts`, instalado no `App.tsx`. Nao voltar a ignorar botao e link no seletor, era a causa de a fileira de incisos nao arrastar. Clique simples continua pelo limiar de movimento e o clique depois do arrastar e suprimido. Campo de texto, slider e `data-no-drag` ficam fora.

- **Sem fundo quadriculado animado, regra global (2026-12-15):** nunca usar ShapeGrid nem fundo de quadrados animado em nenhuma tela ou função do aplicativo. Fundo de painel é cor sólida, igual Biblioteca. Artigo do blog aberto sem rodapé, funções no trilho do lado direito igual artigo de lei aberto.

- **APK no WhatsApp, regra permanente de Mason em 2026-12-15:** toda build nova Android, ao terminar com sucesso, já envia o APK automático no WhatsApp dele, na mesma conversa dos avisos do InfoJobs, sem ele precisar pedir de novo. Baixar o artefato, descompactar e enviar só o APK, sem AAB nem zip, com versão e link da build. A rota é entrega programada com destino na conversa WhatsApp, a mesma usada pelo monitoramento do InfoJobs, porque mensagem solta de outra conversa não entra nela. Se o anexo não couber, enviar link seguro de download do APK pela mesma rota e avisar o limite. Não afirmar entrega só pelo agendamento, conferir a conversa depois.

- **Paleta das capas, regra de Mason em 2026-12-15:** toda imagem criada para painel deve nascer com a paleta da cor do painel predominante na cena, nao apenas com um degrade por cima. Nao precisa ser monocromatica, mas a cor principal da imagem, luz, reflexos e elementos de destaque devem combinar com painel e icone. Vale para Biblioteca, vermelha, e para cada lei na sua cor, nunca reaproveitar tonalidade de outra lei.

- **Margem de segurança com respiro, regra de Mason em 2026-12-15:** conteúdo nunca colado nas laterais nem no menu lateral. Biblioteca usa margem lateral visível de 24px no mobile, 32px em tela média e 56px no desktop, alinhando painel, busca, títulos, capas e listas. Ao ajustar margem, medir antes e depois e aumentar de verdade quando Mason pedir mais respiro, nunca diminuir.

- **Tudo em lote, regra de Mason em 2026-12-15:** agrupar frentes pendentes, preparar local sem buscar master repetido, fechar uma vez com um push, um deploy Pages e uma build Android final com APK automático no WhatsApp. Não disparar build nem deploy de um em um por ajuste, salvo Mason pedir urgência isolada.
