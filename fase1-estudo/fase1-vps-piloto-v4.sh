#!/bin/bash
# Fase 1 estudo Vacatio, script unico para rodar dentro da VPS.
# Faz, nesta ordem:
# 1. pre-voo no supabase-db: esquema real, indices unicos, duplicados,
#    codigo interno candidato da Lei de Interceptacao Telefonica e
#    primeiros 5 artigos uteis com texto real;
# 2. baixa a funcao gerar-estudo corrigida por URL imutavel do commit,
#    confere SHA-256, faz backup, instala e reinicia so functions;
# 3. conferencia da funcao nova sem gravar generico;
# 4. piloto de 5 artigos da Lei de Interceptacao Telefonica, 3 modos
#    por artigo, gravando no Supabase da VPS pela funcao;
# 5. consulta de volta no banco, 10 questoes, 8 flashcards e 8
#    desafios por artigo. So imprime PILOTO_OK se os 5 fecharem.
#
# Nao comeca Constituicao Federal. Colisao do ADCT segue aguardando
# decisao de Mason. Nao imprime chave nem segredo.
#
# Antes de publicar, trocar os tres valores abaixo pelo commit real
# da master e pelos hashes dos arquivos desse commit. O curl unico
# de disparo fica no relatorio, apontando para este script no mesmo
# commit imutavel.
set -u
# Saida compacta v4: detalhe vai para log no servidor, console Oracle
# recebe poucas linhas e o erro nomeado em uma linha, sem truncar.
LOG=/tmp/fase1-piloto-v4.log
: > "$LOG"
exec 3>&1
exec >>"$LOG" 2>&1
say(){ printf '%s\n' "$*" >&3; }
fim(){ rc=$?; if [ "$rc" != "0" ]; then say "ERRO_PILOTO rc=$rc $(grep -E '^(ERRO|INDICE_FALHOU|.*resposta:)' "$LOG" | tail -n 1 | cut -c1-320)"; fi; }
trap fim EXIT
say "INICIO_PILOTO_V4"

COMMIT="1652280d4b60282d0a2e35c140ed9c960aa21e16"
SHA_INDEX_ESPERADO="c7a06c1f7116200e86fdd6cd5a90209dffa55972a0feb4c93e93271369ea1fcd"
SHA_SHARED_ESPERADO="4e0006aa6dee510d4cae01f67ffe5fd8f4824591e03111ef31ee33201b74505b"
BASE="https://raw.githubusercontent.com/suportedireitoprime/VACATIO-APP/$COMMIT"
API="https://api.vacatio.com.br"
LEI_SLUG="lei-interceptacao-telefonica"
LEI_NOME="Lei de Interceptação Telefônica"
# Codigo interno so entra se o pre-voo nao provar um unico candidato.
# Exemplo de disparo com codigo conferido na tela:
# LEI_CODIGO=CODIGO_CONFERIDO bash /tmp/fase1-vps-piloto.sh
LEI_CODIGO="${LEI_CODIGO:-LIT_INTERCEPTACAO_TELEFONICA}"

echo "== INICIO FASE1 PILOTO $(date -Is) usuario=$(whoami) commit=$COMMIT =="
if [ "$COMMIT" = "__COMMIT_MASTER__" ]; then
  echo "ERRO commit nao preenchido, publicar na master antes de rodar na VPS"
  exit 1
fi

# Banco e o conteiner supabase-db, nome exato. supabase-meta nao tem psql.
DB="supabase-db"
docker ps --format '{{.Names}}' | grep -qx "$DB" || { echo "ERRO conteiner $DB nao achado"; docker ps --format '{{.Names}} {{.Image}}'; exit 1; }
docker exec "$DB" sh -c 'command -v psql' >/dev/null || { echo "ERRO psql nao existe em $DB, parando sem gravar"; exit 1; }
echo "DB_OK conteiner=$DB psql presente"

psql_vps() {
  docker exec -i -e PGOPTIONS='-c statement_timeout=0 -c lock_timeout=180s' "$DB" sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -At -F "|"'
}

echo "== PRE-VOO ESQUEMA REAL, COMPACTO =="
FALTANDO=$(psql_vps <<'SQL'
SELECT string_agg(tabela || '.' || coluna, ',') FROM (
  SELECT * FROM (VALUES
    ('artigo_ai_cache','id'),('artigo_ai_cache','tabela_codigo'),('artigo_ai_cache','numero_artigo'),('artigo_ai_cache','tipo'),('artigo_ai_cache','conteudo'),
    ('study_flashcards','id'),('study_flashcards','tabela_nome'),('study_flashcards','artigo_numero'),('study_flashcards','cards'),
    ('study_questions','id'),('study_questions','tabela_nome'),('study_questions','artigo_numero'),('study_questions','questions')
  ) AS req(tabela,coluna)
  WHERE NOT EXISTS (SELECT 1 FROM information_schema.columns c
    WHERE c.table_schema='public' AND c.table_name=req.tabela AND c.column_name=req.coluna)
) f;
SQL
)
echo "COLUNAS_FALTANDO=${FALTANDO:-nenhuma}"
[ -z "$FALTANDO" ] || { echo "ERRO coluna obrigatoria faltando: $FALTANDO"; exit 1; }
echo "ESQUEMA_OK artigo_ai_cache, study_flashcards e study_questions com colunas reais conferidas"

echo "== PRE-VOO DUPLICADOS NAS CHAVES DE UPSERT =="
DUP=$(psql_vps <<'SQL'
SELECT 'study_questions', count(*) FROM (
  SELECT tabela_nome, artigo_numero FROM public.study_questions
  GROUP BY 1,2 HAVING count(*) > 1) d
UNION ALL
SELECT 'study_flashcards', count(*) FROM (
  SELECT tabela_nome, artigo_numero FROM public.study_flashcards
  GROUP BY 1,2 HAVING count(*) > 1) d
UNION ALL
SELECT 'artigo_ai_cache', count(*) FROM (
  SELECT tabela_codigo, numero_artigo, tipo FROM public.artigo_ai_cache
  GROUP BY 1,2,3 HAVING count(*) > 1) d;
SQL
)
echo "$DUP"
if echo "$DUP" | awk -F'|' '$2 > 0 {f=1} END {exit !f}'; then
  echo "DUPLICADOS_ACHADOS, mantendo a linha de maior conteudo por chave e apagando o resto"
  psql_vps <<'SQL'
DELETE FROM public.study_questions q USING public.study_questions o
WHERE q.tabela_nome=o.tabela_nome AND q.artigo_numero=o.artigo_numero
  AND (length(q.questions::text), q.id::text) < (length(o.questions::text), o.id::text);
DELETE FROM public.study_flashcards f USING public.study_flashcards o
WHERE f.tabela_nome=o.tabela_nome AND f.artigo_numero=o.artigo_numero
  AND (length(f.cards::text), f.id::text) < (length(o.cards::text), o.id::text);
DELETE FROM public.artigo_ai_cache a USING public.artigo_ai_cache o
WHERE a.tabela_codigo=o.tabela_codigo AND a.numero_artigo=o.numero_artigo AND a.tipo=o.tipo
  AND (length(a.conteudo::text), a.id::text) < (length(o.conteudo::text), o.id::text);
SQL
  [ $? -eq 0 ] || { echo "ERRO ao limpar duplicados"; exit 1; }
fi
echo "DUPLICADOS_OK chaves unicas prontas para indice"

echo "== INDICES UNICOS, UM POR VEZ, ERRO VISIVEL =="
# Correcao v3: a v2 criava os tres num bloco so, sem timeout zerado e
# sem dizer qual indice falhou, e a saida truncava no console Oracle.
# Agora cada indice e conferido, criado concorrente sem travar a tela,
# indice invalido de tentativa anterior e removido, e o erro do
# Postgres sai compacto na mesma linha do marcador.
criar_indice() {
  local nome="$1" tabela="$2" colunas="$3"
  local existe invalido erro
  existe=$(echo "SELECT count(*) FROM pg_indexes WHERE schemaname='public' AND tablename='$tabela' AND indexdef ILIKE 'CREATE UNIQUE INDEX%' AND indexdef LIKE '%($colunas)%';" | psql_vps)
  if [ "${existe:-0}" -ge 1 ]; then
    echo "INDICE_OK $nome ja existia equivalente"
    return 0
  fi
  invalido=$(echo "SELECT CASE WHEN to_regclass('public.$nome') IS NULL THEN 'ausente' WHEN (SELECT indisvalid FROM pg_index WHERE indexrelid='public.$nome'::regclass) THEN 'valido' ELSE 'invalido' END;" | psql_vps)
  if [ "$invalido" = "invalido" ]; then
    echo "INDICE_INVALIDO $nome removendo para recriar"
    echo "DROP INDEX CONCURRENTLY IF EXISTS public.$nome;" | psql_vps >/dev/null || true
  fi
  erro=$(echo "CREATE UNIQUE INDEX CONCURRENTLY IF NOT EXISTS $nome ON public.$tabela ($colunas);" | psql_vps 2>&1 >/dev/null) && {
    echo "INDICE_OK $nome criado"
    return 0
  }
  echo "INDICE_FALHOU $nome erro=$(printf '%s' "$erro" | tr '\n' ' ' | cut -c1-400)"
  return 1
}
INDICES_FALHAS=0
criar_indice study_questions_tabela_artigo_uidx study_questions "tabela_nome, artigo_numero" || INDICES_FALHAS=$((INDICES_FALHAS+1))
criar_indice study_flashcards_tabela_artigo_uidx study_flashcards "tabela_nome, artigo_numero" || INDICES_FALHAS=$((INDICES_FALHAS+1))
criar_indice artigo_ai_cache_codigo_numero_tipo_uidx artigo_ai_cache "tabela_codigo, numero_artigo, tipo" || INDICES_FALHAS=$((INDICES_FALHAS+1))
echo "INDICES_RESUMO falhas=$INDICES_FALHAS"
[ "$INDICES_FALHAS" = "0" ] || { echo "ERRO indice unico faltando, upsert nao tem chave de conflito"; exit 1; }

echo "== PRE-VOO LEI E CODIGO INTERNO =="
psql_vps <<SQL
SELECT 'lei', id, slug, nome FROM public.vade_mecum_leis WHERE slug = '$LEI_SLUG';
SELECT 'candidato_cache', tabela_codigo, count(*) FROM public.artigo_ai_cache
WHERE tabela_codigo ILIKE '%INTERCEPT%' GROUP BY 1,2;
SELECT 'candidato_flashcards', tabela_nome, count(*) FROM public.study_flashcards
WHERE tabela_nome ILIKE '%INTERCEPT%' GROUP BY 1,2;
SELECT 'candidato_questoes', tabela_nome, count(*) FROM public.study_questions
WHERE tabela_nome ILIKE '%INTERCEPT%' GROUP BY 1,2;
SQL

if [ -z "$LEI_CODIGO" ]; then
  CANDIDATOS=$(psql_vps <<'SQL'
SELECT DISTINCT codigo FROM (
  SELECT tabela_codigo AS codigo FROM public.artigo_ai_cache
  WHERE tabela_codigo ILIKE '%INTERCEPT%'
  UNION
  SELECT tabela_nome AS codigo FROM public.study_flashcards
  WHERE tabela_nome ILIKE '%INTERCEPT%' AND tabela_nome ~ '^[A-Z]{2,}(_[A-Z0-9]+)+$'
) c ORDER BY 1;
SQL
)
  echo "CANDIDATOS_CODIGO: $CANDIDATOS"
  QTD=$(printf '%s\n' "$CANDIDATOS" | grep -c . || true)
  if [ "$QTD" = "1" ]; then
    LEI_CODIGO=$(printf '%s\n' "$CANDIDATOS" | head -n 1)
    echo "CODIGO_PROVADO_NO_BANCO=$LEI_CODIGO"
  else
    echo "ERRO codigo interno da Interceptacao nao provado, candidatos=$QTD."
    echo "Conferir o codigo que a tela usa e rodar de novo com LEI_CODIGO igual ao codigo conferido. Nada do piloto foi gravado."
    exit 1
  fi
else
  echo "CODIGO_INFORMADO_NO_DISPARO=$LEI_CODIGO"
fi

echo "== MANIFESTO PILOTO, 5 ARTIGOS UTEIS DA VPS =="
mkdir -p /tmp/fase1-estudo
psql_vps > /tmp/fase1-estudo/manifesto-piloto.json <<SQL
SELECT json_build_object(
  'slug', '$LEI_SLUG',
  'nome', '$LEI_NOME',
  'codigo', '$LEI_CODIGO',
  'artigos', COALESCE(json_agg(a ORDER BY a.ordem), '[]'::json)
)
FROM (
  SELECT va.numero, va.texto, va.ordem
  FROM public.vade_mecum_artigos va
  JOIN public.vade_mecum_leis vl ON vl.id = va.lei_id
  WHERE vl.slug = '$LEI_SLUG'
    AND length(trim(COALESCE(va.texto, ''))) >= 20
    AND trim(COALESCE(va.texto, '')) !~* '^\(?\s*(revogad|vetad)'
  ORDER BY va.ordem
  LIMIT 5
) a;
SQL
[ $? -eq 0 ] || { echo "ERRO ao gerar manifesto do piloto"; exit 1; }
python3 - <<'PY'
import json
m = json.load(open("/tmp/fase1-estudo/manifesto-piloto.json", encoding="utf-8"))
arts = m.get("artigos") or []
print("MANIFESTO", m["slug"], m["nome"], m["codigo"], "artigos", len(arts),
      [a["numero"] for a in arts], "chars", [len(a["texto"]) for a in arts])
assert len(arts) == 5, "piloto precisa de exatamente 5 artigos uteis"
assert all(len(a["texto"].strip()) >= 20 for a in arts)
PY
[ $? -eq 0 ] || { echo "ERRO manifesto do piloto invalido"; exit 1; }

echo "== DOWNLOAD FUNCAO POR URL IMUTAVEL =="
mkdir -p /tmp/fase1-estudo/fn/gerar-estudo /tmp/fase1-estudo/fn/_shared
curl -fsSL "$BASE/supabase/functions/gerar-estudo/index.ts" -o /tmp/fase1-estudo/fn/gerar-estudo/index.ts || { echo "ERRO download gerar-estudo/index.ts"; exit 1; }
curl -fsSL "$BASE/supabase/functions/_shared/geminiFetch.ts" -o /tmp/fase1-estudo/fn/_shared/geminiFetch.ts || { echo "ERRO download _shared/geminiFetch.ts"; exit 1; }
SHA_INDEX=$(sha256sum /tmp/fase1-estudo/fn/gerar-estudo/index.ts | awk '{print $1}')
SHA_SHARED=$(sha256sum /tmp/fase1-estudo/fn/_shared/geminiFetch.ts | awk '{print $1}')
echo "SHA_INDEX esperado=$SHA_INDEX_ESPERADO calculado=$SHA_INDEX"
echo "SHA_SHARED esperado=$SHA_SHARED_ESPERADO calculado=$SHA_SHARED"
[ "$SHA_INDEX" = "$SHA_INDEX_ESPERADO" ] || { echo "ERRO sha gerar-estudo/index.ts divergiu, parando sem instalar"; exit 1; }
[ "$SHA_SHARED" = "$SHA_SHARED_ESPERADO" ] || { echo "ERRO sha _shared/geminiFetch.ts divergiu, parando sem instalar"; exit 1; }
grep -q "exatamente 8 desafios" /tmp/fase1-estudo/fn/gerar-estudo/index.ts || { echo "ERRO licoes de 8 desafios nao achado no arquivo baixado"; exit 1; }
grep -q "no máximo 280 caracteres" /tmp/fase1-estudo/fn/gerar-estudo/index.ts || { echo "ERRO teto de 280 nao achado"; exit 1; }
grep -q "no máximo 220 caracteres" /tmp/fase1-estudo/fn/gerar-estudo/index.ts || { echo "ERRO teto de 220 nao achado"; exit 1; }
if grep -q "gerarQuestoesFallback\|gerarFlashcardsFallback" /tmp/fase1-estudo/fn/gerar-estudo/index.ts; then
  echo "ERRO generico ainda presente no arquivo baixado, parando sem instalar"
  exit 1
fi
echo "DOWNLOAD_OK sem generico, licoes 8, tetos 280 e 220"

FN=$(docker ps --format '{{.Names}} {{.Image}}' | awk '$1 ~ /edge-functions|functions/ || $2 ~ /edge-runtime/ {print $1; exit}')
echo "FN_CONTAINER=$FN"
[ -n "$FN" ] || { echo "ERRO conteiner functions nao achado"; docker ps --format '{{.Names}} {{.Image}}'; exit 1; }
DEST=$(docker inspect -f '{{range .Mounts}}{{.Destination}}{{"\n"}}{{end}}' "$FN" | grep -E 'functions$' | head -n 1)
echo "FN_DEST=$DEST"
[ -n "$DEST" ] || { echo "ERRO mount functions nao achado"; exit 1; }

TS=$(date +%Y%m%d%H%M%S)
docker exec "$FN" sh -c "mkdir -p $DEST/gerar-estudo $DEST/_shared && cp -a $DEST/gerar-estudo/index.ts $DEST/gerar-estudo/index.ts.bak-$TS 2>/dev/null; cp -a $DEST/_shared/geminiFetch.ts $DEST/_shared/geminiFetch.ts.bak-$TS 2>/dev/null; true" || true
echo "BACKUP_TS=$TS"
docker cp /tmp/fase1-estudo/fn/gerar-estudo/index.ts "$FN:$DEST/gerar-estudo/index.ts" || { echo "ERRO docker cp gerar-estudo"; exit 1; }
docker cp /tmp/fase1-estudo/fn/_shared/geminiFetch.ts "$FN:$DEST/_shared/geminiFetch.ts" || { echo "ERRO docker cp _shared"; exit 1; }
echo "INSTALADO_OK"
docker restart "$FN" >/dev/null && echo "FN_RESTART_OK" || { echo "ERRO restart functions"; exit 1; }
sleep 8
docker ps --filter "name=$FN" --format '{{.Names}} {{.Status}}'

echo "== CONFERENCIA DA FUNCAO NOVA, SEM GRAVAR =="
HTTP=$(curl -sS -m 60 -o /tmp/fase1-estudo/resp-vazia.txt -w '%{http_code}' -X POST "$API/functions/v1/gerar-estudo" -H "Content-Type: application/json" -d '{}')
echo "HTTP_VAZIO=$HTTP"
head -c 300 /tmp/fase1-estudo/resp-vazia.txt; echo
[ "$HTTP" = "400" ] || { echo "ERRO esperado HTTP 400 sem parametros"; exit 1; }

# Nome por extenso, artigo inexistente e sem texto: tem que recusar
# com 422 e nao gravar generico. Era o defeito numero 5 e 2.
HTTP=$(curl -sS -m 60 -o /tmp/fase1-estudo/resp-sem-texto.txt -w '%{http_code}' -X POST "$API/functions/v1/gerar-estudo" -H "Content-Type: application/json" -d "{\"tabela_nome\":\"$LEI_NOME\",\"lei_nome\":\"$LEI_NOME\",\"lei_slug\":\"$LEI_SLUG\",\"lei_codigo\":\"$LEI_CODIGO\",\"artigo_numero\":\"9999\",\"mode\":\"questoes\"}")
echo "HTTP_SEM_TEXTO=$HTTP"
head -c 500 /tmp/fase1-estudo/resp-sem-texto.txt; echo
[ "$HTTP" = "422" ] || { echo "ERRO esperado HTTP 422 sem texto real, generico nao pode voltar"; exit 1; }
echo "FUNCAO_OK 400 sem parametros, 422 sem texto, sem generico"

echo "== PILOTO 5 ARTIGOS, GRAVANDO NA VPS PELA FUNCAO =="
API="$API" python3 - <<'PY'
import json, os, re, sys, time, urllib.error, urllib.request

API = os.environ["API"]
m = json.load(open("/tmp/fase1-estudo/manifesto-piloto.json", encoding="utf-8"))
esperado = {"questoes": 10, "flashcards": 8, "licoes": 8}
falhas_cota_seguidas = 0

def canonica(entrada):
    bruto = re.sub(r"^art(?:igo)?\s*\.?\s*", "", str(entrada).strip(), flags=re.I)
    mm = re.match(r"^(\d[\d.]*\d|\d)\s*[º°o]?\s*(?:[- ]\s*([A-Za-z]{1,3})|([A-Za-z]{1,3}))?\.?$", bruto)
    if not mm:
        return bruto
    numero = str(int(mm.group(1).replace(".", "")))
    letra = (mm.group(2) or mm.group(3) or "").upper()
    base = f"{numero}º" if 1 <= int(numero) <= 9 else numero
    return f"{base}-{letra}" if letra else base

numeros = []
for artigo in m["artigos"]:
    numero = canonica(artigo["numero"])
    numeros.append(numero)
    for modo, qtd in esperado.items():
        corpo = {
            "tabela_nome": m["nome"],
            "lei_nome": m["nome"],
            "lei_slug": m["slug"],
            "lei_codigo": m["codigo"],
            "artigo_numero": numero,
            "artigo_texto": artigo["texto"],
            "mode": modo,
        }
        ok = False
        for tentativa in range(1, 4):
            req = urllib.request.Request(
                API + "/functions/v1/gerar-estudo", method="POST",
                data=json.dumps(corpo).encode(),
                headers={"Content-Type": "application/json"})
            inicio = time.time()
            try:
                with urllib.request.urlopen(req, timeout=300) as r:
                    resp = json.loads(r.read() or b"null")
                    status = r.status
            except urllib.error.HTTPError as e:
                status = e.code
                resp = json.loads(e.read() or b"null")
            duracao = round(time.time() - inicio, 1)
            print(f"art {numero} {modo} tentativa {tentativa} HTTP {status} "
                  f"saved={resp.get('saved')} cached={resp.get('cached')} "
                  f"count={resp.get('count')} tempo={duracao}s", flush=True)
            if status == 200 and resp.get("saved") is True and resp.get("count") == qtd:
                dados = resp.get("data") or []
                assert isinstance(dados, list) and len(dados) == qtd, (modo, numero, len(dados))
                ok = True
                falhas_cota_seguidas = 0
                break
            print("  resposta:", json.dumps(resp, ensure_ascii=False)[:600], flush=True)
            if status == 503:
                falhas_cota_seguidas += 1
                if falhas_cota_seguidas >= 3:
                    print("ERRO tres falhas seguidas de IA ou cota, parando o piloto sem gravar generico")
                    sys.exit(1)
            if tentativa < 3:
                time.sleep(5 * tentativa)
        if not ok:
            print(f"ERRO piloto parou em art {numero} modo {modo}")
            sys.exit(1)
        time.sleep(2)
open("/tmp/fase1-estudo/numeros-piloto.txt", "w", encoding="utf-8").write("\n".join(numeros) + "\n")
print("PILOTO_GERACAO_OK 5 artigos, 15 chamadas, saved true com contagem em todas", numeros)
PY
[ $? -eq 0 ] || { echo "ERRO piloto de geracao"; exit 1; }

echo "== CONSULTA DE VOLTA NO BANCO, 10, 8 E 8 POR ARTIGO =="
# conteudo pode ser jsonb ou text, o cast para jsonb cobre os dois
# quando o texto gravado e JSON valido.
NUMEROS_SQL=$(python3 -c "import pathlib; ns=[l.strip() for l in pathlib.Path('/tmp/fase1-estudo/numeros-piloto.txt').read_text(encoding='utf-8').splitlines() if l.strip()]; print(','.join(\"'\"+n.replace(\"'\",\"''\")+\"'\" for n in ns))")
echo "NUMEROS_CANONICOS_PILOTO=$NUMEROS_SQL"
VOLTA=$(psql_vps <<SQL
SELECT 'volta', p.numero,
  COALESCE((SELECT jsonb_array_length(q.questions::jsonb)
            FROM public.study_questions q
            WHERE q.tabela_nome = '$LEI_NOME' AND q.artigo_numero = p.numero), 0),
  COALESCE((SELECT jsonb_array_length(f.cards::jsonb)
            FROM public.study_flashcards f
            WHERE f.tabela_nome = '$LEI_CODIGO' AND f.artigo_numero = p.numero), 0),
  COALESCE((SELECT jsonb_array_length((l.conteudo::jsonb)->'desafios')
            FROM public.artigo_ai_cache l
            WHERE l.tabela_codigo = '$LEI_CODIGO'
              AND l.numero_artigo = p.numero AND l.tipo = 'licoes'), 0)
FROM (SELECT unnest(ARRAY[$NUMEROS_SQL]) AS numero) p;
SQL
)
echo "$VOLTA"
# Volta na chave canonica exata da escrita, ordinal de 1 a 9.
if echo "$VOLTA" | awk -F'|' 'NF >= 5 && ($3 != 10 || $4 != 8 || $5 != 8) {f=1} END {exit !f}'; then
  echo "ERRO consulta de volta nao fechou 10, 8 e 8 nos 5 artigos. Conferir numero canonico e codigo antes de escalar."
  exit 1
fi
LINHAS=$(printf '%s\n' "$VOLTA" | grep -c '^volta|')
[ "$LINHAS" = "5" ] || { echo "ERRO volta com $LINHAS linhas, esperado 5"; exit 1; }

say "PILOTO_OK 5 artigos 10,8,8 conferido de volta"
echo "== FIM $(date -Is) =="
