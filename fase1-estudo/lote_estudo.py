#!/usr/bin/env python3
"""Lote fase 1 Vacatio estudo. Idempotente, retomavel, grava na VPS.

Regra de Mason: cada lote produzido grava direto no Supabase self-hosted
da VPS e confere contagem de volta. Nada so local. O checkpoint local e
so diario de retomada. A verdade e a consulta de volta nas tabelas.

Uso:
  python3 lote_estudo.py --dry-run
  VACATIO_ANON_KEY=... python3 lote_estudo.py --manifest manifesto.json \
      --lei lei-interceptacao-telefonica --limit 5 --apply

Sem --apply nao chama rede e nao grava. Com --apply, para cada artigo:
1. consulta de volta o que ja existe na VPS e pula o que ja esta valido;
2. chama a funcao gerar-estudo na VPS, que grava com service role;
3. valida a resposta no padrao (10, 8, 8, tetos, sem codigo vazando);
4. consulta de volta nas 3 tabelas e so marca feito com contagem certa.

Manifesto JSON, gerado da VPS antes do lote:
[{"slug":"cp","nome":"Código Penal","codigo":"CP_CODIGO_PENAL",
  "artigos":[{"numero":"1","texto":"...","revogado":false}]}]
"""
import argparse, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request

API = os.environ.get("VACATIO_API", "https://api.vacatio.com.br")
ANON = os.environ.get("VACATIO_ANON_KEY", "")
CODIGO_RE = re.compile(r"\b[A-Z]{2,}(_[A-Z]+){1,}\b|tabela_nome|artigo_numero|study_questions|study_flashcards|artigo_ai_cache")

def canonica(entrada):
    bruto = re.sub(r"^art(?:igo)?\s*\.?\s*", "", str(entrada).strip(), flags=re.I)
    m = re.match(r"^(\d[\d.]*\d|\d)\s*[º°o]?\s*(?:[- ]\s*([A-Za-z]{1,3})|([A-Za-z]{1,3}))?\.?$", bruto)
    if not m:
        return bruto
    numero = str(int(m.group(1).replace(".", "")))
    letra = (m.group(2) or m.group(3) or "").upper()
    base = f"{numero}º" if 1 <= int(numero) <= 9 else numero
    return f"{base}-{letra}" if letra else base

def revogado_ou_vetado(artigo):
    if artigo.get("revogado"):
        return True
    texto = (artigo.get("texto") or "").strip()
    return bool(re.match(r"^\(?\s*(revogad|vetad)", texto, flags=re.I)) or len(texto) < 20

def sem_codigo_vazando(obj):
    return not CODIGO_RE.search(json.dumps(obj, ensure_ascii=False))

def valida_questoes(qs):
    erros = []
    if not isinstance(qs, list) or len(qs) != 10:
        return [f"questoes: esperado 10, veio {len(qs) if isinstance(qs, list) else type(qs).__name__}"]
    gabaritos = []
    for i, q in enumerate(qs, 1):
        alt = q.get("alternativas") or {}
        if sorted(alt.keys()) != ["A", "B", "C", "D"] or len(set(alt.values())) != 4:
            erros.append(f"questao {i}: alternativas invalidas")
        if q.get("gabarito") not in "ABCD" or len(str(q.get("gabarito"))) != 1:
            erros.append(f"questao {i}: gabarito invalido")
        gabaritos.append(q.get("gabarito"))
        if len(q.get("comentario") or "") > 280:
            erros.append(f"questao {i}: comentario {len(q['comentario'])} acima de 280")
        if not (q.get("enunciado") or "").strip():
            erros.append(f"questao {i}: enunciado vazio")
    if len(set(gabaritos)) < 3:
        erros.append(f"questoes: gabarito concentrado {gabaritos}, sinal de generico")
    if not sem_codigo_vazando(qs):
        erros.append("questoes: codigo interno vazando no conteudo")
    return erros

def valida_flashcards(cards):
    erros = []
    if not isinstance(cards, list) or len(cards) != 8:
        return [f"flashcards: esperado 8, veio {len(cards) if isinstance(cards, list) else type(cards).__name__}"]
    for i, c in enumerate(cards, 1):
        if len(c.get("verso") or "") > 220:
            erros.append(f"flashcard {i}: verso {len(c['verso'])} acima de 220")
        if not (c.get("frente") or "").strip() or not (c.get("verso") or "").strip():
            erros.append(f"flashcard {i}: frente ou verso vazio")
    if not sem_codigo_vazando(cards):
        erros.append("flashcards: codigo interno vazando no conteudo")
    return erros

TIPOS_DESAFIO = {"complete", "monte", "certo_errado", "caso", "identifique_erro"}

def valida_licoes(desafios):
    erros = []
    if not isinstance(desafios, list) or len(desafios) != 8:
        return [f"licoes: esperado 8 desafios, veio {len(desafios) if isinstance(desafios, list) else type(desafios).__name__}"]
    tipos = {d.get("tipo") for d in desafios}
    if tipos != TIPOS_DESAFIO:
        erros.append(f"licoes: tipos presentes {sorted(t for t in tipos if t)}, esperado os 5 tipos")
    for i, d in enumerate(desafios, 1):
        if d.get("tipo") not in TIPOS_DESAFIO:
            erros.append(f"desafio {i}: tipo invalido {d.get('tipo')}")
        if not (d.get("titulo") or "").strip():
            erros.append(f"desafio {i}: titulo vazio")
        if not (d.get("enunciado") or "").strip() or not (d.get("comentario") or "").strip():
            erros.append(f"desafio {i}: enunciado ou comentario vazio")
        if len(d.get("comentario") or "") > 280:
            erros.append(f"desafio {i}: comentario acima de 280")
        if d.get("tipo") == "monte":
            frag, ordem = d.get("fragmentos") or [], d.get("ordem") or []
            if len(frag) < 3 or sorted(ordem) != list(range(len(frag))):
                erros.append(f"desafio {i}: monte com fragmentos ou ordem invalidos")
        elif d.get("tipo") == "certo_errado":
            if not isinstance(d.get("correta"), bool):
                erros.append(f"desafio {i}: certo_errado sem correta booleana")
        else:
            op = d.get("opcoes") or []
            if len(op) < 3 or not isinstance(d.get("correta"), int) or not 0 <= d["correta"] < len(op):
                erros.append(f"desafio {i}: opcoes ou correta invalidas")
    if not sem_codigo_vazando(desafios):
        erros.append("licoes: codigo interno vazando no conteudo")
    return erros

VALIDADORES = {"questoes": valida_questoes, "flashcards": valida_flashcards, "licoes": valida_licoes}

def http_json(metodo, caminho, corpo=None):
    req = urllib.request.Request(
        API + caminho, method=metodo,
        data=json.dumps(corpo).encode() if corpo is not None else None,
        headers={"Content-Type": "application/json", "apikey": ANON,
                 "Authorization": f"Bearer {ANON}"})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return json.loads(r.read() or b"null")
    except urllib.error.HTTPError as e:
        corpo = e.read().decode("utf-8", "replace")[:600]
        raise RuntimeError(f"HTTP {e.code} em {caminho}: {corpo}") from e

def consulta_volta(lei, numero_canonico):
    """Contagem real na VPS. Questoes por nome extenso, flashcards e
    licoes pelo codigo que a tela consulta hoje."""
    q = urllib.parse.quote
    linhas_q = http_json("GET", f"/rest/v1/study_questions?select=questions&tabela_nome=eq.{q(lei['nome'])}&artigo_numero=eq.{q(numero_canonico)}")
    linhas_f = http_json("GET", f"/rest/v1/study_flashcards?select=cards&tabela_nome=eq.{q(lei['codigo'])}&artigo_numero=eq.{q(numero_canonico)}")
    linhas_l = http_json("GET", f"/rest/v1/artigo_ai_cache?select=conteudo&tabela_codigo=eq.{q(lei['codigo'])}&numero_artigo=eq.{q(numero_canonico)}&tipo=eq.licoes")
    def desafios(linhas):
        if not linhas:
            return None
        c = linhas[0].get("conteudo")
        if isinstance(c, str):
            c = json.loads(c)
        return (c or {}).get("desafios") or c
    return {
        "questoes": linhas_q[0]["questions"] if linhas_q else None,
        "flashcards": linhas_f[0]["cards"] if linhas_f else None,
        "licoes": desafios(linhas_l),
    }

def gera_e_grava_na_vps(lei, artigo, numero_canonico, modo):
    """A funcao gerar-estudo grava no Supabase da VPS com service role.
    Questoes vao com nome da lei por extenso. Flashcards e licoes vao
    com o codigo que a tela consulta. O conteudo nunca leva o codigo."""
    resp = http_json("POST", "/functions/v1/gerar-estudo", {
        "tabela_nome": lei["nome"], "lei_nome": lei["nome"],
        "lei_slug": lei["slug"], "lei_codigo": lei["codigo"],
        "artigo_numero": numero_canonico, "artigo_texto": artigo["texto"],
        "mode": modo})
    esperado = {"questoes": 10, "flashcards": 8, "licoes": 8}[modo]
    if resp.get("saved") is not True or resp.get("count") != esperado:
        raise RuntimeError(
            f"gerar-estudo nao provou gravacao em {modo} art. {numero_canonico}: "
            f"saved={resp.get('saved')} count={resp.get('count')} erro={resp.get('error')}")
    return resp.get("data")

def processa_artigo(lei, artigo, pausa):
    numero = canonica(artigo["numero"])
    if revogado_ou_vetado(artigo):
        return {"lei": lei["slug"], "artigo": numero, "estado": "pulado_revogado_vetado"}
    antes = consulta_volta(lei, numero)
    faltando = [m for m in VALIDADORES if VALIDADORES[m](antes[m])]
    for modo in faltando:
        for tentativa in range(1, 4):
            dados = gera_e_grava_na_vps(lei, artigo, numero, modo)
            erros = VALIDADORES[modo](dados)
            if not erros:
                break
            if tentativa == 3:
                return {"lei": lei["slug"], "artigo": numero, "estado": "reprovado_validacao",
                        "modo": modo, "erros": erros}
            time.sleep(pausa * tentativa)
        time.sleep(pausa)
    depois = consulta_volta(lei, numero)
    contagens = {m: (len(depois[m]) if isinstance(depois[m], list) else 0) for m in VALIDADORES}
    erros = {m: VALIDADORES[m](depois[m]) for m in VALIDADORES if VALIDADORES[m](depois[m])}
    estado = "gravado_conferido" if not erros and contagens == {"questoes": 10, "flashcards": 8, "licoes": 8} else "gravado_sem_conferencia"
    return {"lei": lei["slug"], "artigo": numero, "estado": estado,
            "contagens_volta": contagens, "erros": erros}

def dry_run():
    assert [canonica(x) for x in ["1", "9", "10", "121-A", "121a", "1.000", "1001", "1º-A"]] == \
        ["1º", "9º", "10", "121-A", "121-A", "1000", "1001", "1º-A"]
    assert revogado_ou_vetado({"numero": "5", "texto": "(Revogado pela Lei X)"})
    assert revogado_ou_vetado({"numero": "6", "texto": "(Vetado)"})
    assert not revogado_ou_vetado({"numero": "1", "texto": "Não há crime sem lei anterior que o defina."})
    q = [{"enunciado": f"Pergunta {i}?", "alternativas": {k: f"opcao {k}{i}" for k in "ABCD"},
          "gabarito": "ABCD"[i % 4], "comentario": "Direto e reto."} for i in range(10)]
    f = [{"frente": f"Pergunta {i}?", "verso": "Resposta curta."} for i in range(8)]
    base = {"titulo": "t", "enunciado": "Responda.", "comentario": "Curto."}
    l = [dict(base, tipo="complete", opcoes=["a", "b", "c"], correta=0),
         dict(base, tipo="complete", opcoes=["a", "b", "c"], correta=1),
         dict(base, tipo="monte", fragmentos=["a", "b", "c"], ordem=[2, 0, 1]),
         dict(base, tipo="monte", fragmentos=["a", "b", "c"], ordem=[0, 1, 2]),
         dict(base, tipo="certo_errado", correta=True),
         dict(base, tipo="certo_errado", correta=False),
         dict(base, tipo="caso", opcoes=["a", "b", "c"], correta=2),
         dict(base, tipo="identifique_erro", opcoes=["a", "b", "c"], correta=0)]
    assert valida_questoes(q) == [] and valida_flashcards(f) == [] and valida_licoes(l) == []
    assert valida_questoes(q[:5]), "generico de 5 tem que reprovar"
    assert valida_flashcards(f[:5]), "generico de 5 tem que reprovar"
    q_ruim = [dict(x, comentario="x" * 281) for x in q]
    assert valida_questoes(q_ruim), "comentario acima de 280 tem que reprovar"
    print("DRY_RUN_OK canonica, revogado, vetado, 10, 8, 8, tetos 280 e 220, generico reprovado. Nada gravado.")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--apply", action="store_true", help="grava na VPS via gerar-estudo")
    ap.add_argument("--manifest")
    ap.add_argument("--lei", help="slug da lei no manifesto")
    ap.add_argument("--limit", type=int, default=5)
    ap.add_argument("--pausa", type=float, default=2.0, help="segundos entre chamadas de IA")
    ap.add_argument("--checkpoint", default="checkpoint-fase1.jsonl")
    args = ap.parse_args()
    if args.dry_run or not args.apply:
        dry_run()
        if not args.apply:
            print("Sem --apply: nenhuma chamada de rede, nenhuma gravacao.")
            return
    if not ANON:
        sys.exit("ERRO defina VACATIO_ANON_KEY, chave publica do aplicativo, para consulta de volta")
    manifesto = json.load(open(args.manifest, encoding="utf-8"))
    leis = [l for l in manifesto if not args.lei or l["slug"] == args.lei]
    if not leis:
        sys.exit(f"ERRO lei {args.lei} nao esta no manifesto")
    feitos = 0
    with open(args.checkpoint, "a", encoding="utf-8") as ck:
        for lei in leis:
            for artigo in lei["artigos"]:
                if feitos >= args.limit:
                    print(f"LIMITE {args.limit} atingido. Retome com o mesmo comando, o que ja esta valido na VPS e pulado.")
                    return
                resultado = processa_artigo(lei, artigo, args.pausa)
                print(json.dumps(resultado, ensure_ascii=False), flush=True)
                ck.write(json.dumps(resultado, ensure_ascii=False) + "\n"); ck.flush()
                if resultado["estado"] != "pulado_revogado_vetado":
                    feitos += 1

if __name__ == "__main__":
    main()
