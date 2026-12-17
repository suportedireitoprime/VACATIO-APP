#!/usr/bin/env python3
# Lote retomavel da fase 1, lei inteira por vez.
# Uso: VACATIO_ANON_KEY=chave_publica python3 lote-fase1.py --lei lei-interceptacao-telefonica --limite 25
# Sem --apply so confere contagens. Com --apply gera o que falta pela
# funcao gerar-estudo, que grava no Supabase da VPS, e confere de volta.
# Artigo valido e pulado, entao rodar de novo retoma sem duplicar.
import argparse, json, os, re, sys, time, urllib.parse, urllib.request, urllib.error

API = "https://api.vacatio.com.br"
ANON = os.environ.get("VACATIO_ANON_KEY", "")
# slug da VPS, nome por extenso, codigo interno que a tela usa
LEIS = [
 ("cf", "Constituição Federal", "CF88_CONSTITUICAO_FEDERAL"),
 ("cp", "Código Penal", "CP_CODIGO_PENAL"),
 ("cpp", "Código de Processo Penal", "CPP_CODIGO_PROCESSO_PENAL"),
 ("cc", "Código Civil", "CC_CODIGO_CIVIL"),
 ("cpc", "Código de Processo Civil", "CPC_CODIGO_PROCESSO_CIVIL"),
 ("clt", "Consolidação das Leis do Trabalho", "CLT_CONSOLIDACAO_LEIS_TRABALHO"),
 ("ctn", "Código Tributário Nacional", "CTN_CODIGO_TRIBUTARIO_NACIONAL"),
 ("cdc", "Código de Defesa do Consumidor", "CDC_CODIGO_DEFESA_CONSUMIDOR"),
 ("estatuto-oab", "Estatuto da OAB", "EOAB_ESTATUTO_OAB"),
 ("codigo-etica-oab-2015", "Código de Ética e Disciplina da OAB", "codigo-etica-oab-2015"),
 ("lei-drogas", "Lei de Drogas", "LD_LEI_DROGAS"),
 ("lei-lep", "Lei de Execução Penal", "LEP_EXECUCAO_PENAL"),
 ("lei-maria-penha", "Lei Maria da Penha", "LMP_MARIA_PENHA"),
 ("lei-improbidade", "Lei de Improbidade Administrativa", "LIA_IMPROBIDADE_ADMINISTRATIVA"),
 ("lei-licitacoes", "Lei de Licitações e Contratos", "NLL_LICITACOES"),
 ("estatuto-eca", "Estatuto da Criança e do Adolescente", "ECA_ESTATUTO_CRIANCA_ADOLESCENTE"),
 ("ctb", "Código de Trânsito Brasileiro", "CTB_CODIGO_TRANSITO_BRASILEIRO"),
 ("lei-lindb", "Lei de Introdução às Normas do Direito Brasileiro", "LINDB_INTRODUCAO_NORMAS"),
 ("lje", "Lei dos Juizados Especiais", "LJE_JUIZADOS_ESPECIAIS"),
 ("lei-mandado-seguranca", "Lei do Mandado de Segurança", "LMS_MANDADO_SEGURANCA"),
 ("lei-acao-civil-publica", "Lei da Ação Civil Pública", "LACP_ACAO_CIVIL_PUBLICA"),
 ("lei-abuso-autoridade", "Lei de Abuso de Autoridade", "LAA_ABUSO_AUTORIDADE"),
 ("lei-crimes-hediondos", "Lei de Crimes Hediondos", "LCH_CRIMES_HEDIONDOS"),
 ("lei-lavagem-dinheiro", "Lei de Lavagem de Dinheiro", "LLAV_LAVAGEM_DINHEIRO"),
 ("estatuto-desarmamento", "Estatuto do Desarmamento", "ED_ESTATUTO_DESARMAMENTO"),
 ("lei-interceptacao-telefonica", "Lei de Interceptação Telefônica", "LIT_INTERCEPTACAO_TELEFONICA"),
]
MODOS = [("questoes", 10), ("flashcards", 8), ("licoes", 8)]

def canonico(numero):
    s = str(numero).strip().replace(".", "")
    m = re.match(r"^(\d+)\s*[- ]?\s*([A-Za-z])?$", s.replace("º", ""))
    if not m: return None
    n, letra = int(m.group(1)), (m.group(2) or "").upper()
    base = f"{n}º" if n <= 9 else str(n)
    return base + (f"-{letra}" if letra else "")

def req(metodo, caminho, corpo=None):
    h = {"Content-Type": "application/json"}
    if ANON: h.update({"apikey": ANON, "Authorization": f"Bearer {ANON}"})
    r = urllib.request.Request(API + caminho, method=metodo,
        data=json.dumps(corpo).encode() if corpo is not None else None, headers=h)
    try:
        with urllib.request.urlopen(r, timeout=300) as resp:
            return resp.status, json.loads(resp.read() or b"null")
    except urllib.error.HTTPError as e:
        try: return e.code, json.loads(e.read() or b"null")
        except Exception: return e.code, {}

def como_dict(valor):
    if isinstance(valor, dict): return valor
    if isinstance(valor, str):
        try:
            dado = json.loads(valor)
            return dado if isinstance(dado, dict) else {}
        except Exception:
            return {}
    return {}

def contagens(nome, codigo):
    out = {}
    for tabela, chave, campo in [("study_questions", nome, "questions"),
                                  ("study_flashcards", codigo, "cards")]:
        q = urllib.parse.urlencode({"select": f"artigo_numero,{campo}",
                                    "tabela_nome": f"eq.{chave}", "limit": "5000"})
        st, dados = req("GET", f"/rest/v1/{tabela}?{q}")
        def tamanho(valor):
            if isinstance(valor, str):
                try: valor = json.loads(valor)
                except Exception: return 0
            return len(valor) if isinstance(valor, (list, dict)) else 0
        out[tabela] = {d["artigo_numero"]: tamanho(d.get(campo)) for d in dados} if st == 200 else {}
    q = urllib.parse.urlencode({"select": "numero_artigo,conteudo",
        "tabela_codigo": f"eq.{codigo}", "tipo": "eq.licoes", "limit": "5000"})
    st, dados = req("GET", f"/rest/v1/artigo_ai_cache?{q}")
    out["licoes"] = {d["numero_artigo"]: len(como_dict(d.get("conteudo")).get("desafios") or [])
                     for d in dados} if st == 200 else {}
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lei", required=True, help="slug da lei ou 'todas'")
    ap.add_argument("--limite", type=int, default=25, help="artigos por rodada")
    ap.add_argument("--apply", action="store_true")
    a = ap.parse_args()
    leis = LEIS if a.lei == "todas" else [l for l in LEIS if l[0] == a.lei]
    if not leis: sys.exit("ERRO lei fora da fase 1: " + a.lei)
    for slug, nome, codigo in leis:
        if slug == "cf":
            print("CF aguardando decisao do ADCT, pulando"); continue
        q = urllib.parse.urlencode({"select": "id", "slug": f"eq.{slug}"})
        st, dados = req("GET", f"/rest/v1/vade_mecum_leis?{q}")
        if st != 200 or not dados: print(f"ERRO lei nao achada {slug} HTTP {st}"); continue
        lei_id = dados[0]["id"]
        artigos, offset = [], 0
        while True:
            q = urllib.parse.urlencode({"select": "numero,texto,ordem",
                "lei_id": f"eq.{lei_id}", "order": "ordem", "limit": "1000", "offset": str(offset)})
            st, pagina = req("GET", f"/rest/v1/vade_mecum_artigos?{q}")
            if st != 200 or not pagina: break
            artigos += pagina; offset += len(pagina)
            if len(pagina) < 1000: break
        uteis, vistos = [], set()
        for art in artigos:
            texto = (art.get("texto") or "").strip()
            numero = canonico(art.get("numero") or "")
            if not numero or numero in vistos or len(texto) < 20: continue
            if re.match(r"^\(?\s*(revogad|vetad)", texto, re.I): continue
            vistos.add(numero); uteis.append((numero, texto))
        c = contagens(nome, codigo)
        prontos = [n for n, _ in uteis if c["study_questions"].get(n) == 10
                   and c["study_flashcards"].get(n) == 8 and c["licoes"].get(n) == 8]
        faltam = [(n, t) for n, t in uteis if n not in prontos]
        print(f"{nome}: uteis={len(uteis)} prontos={len(prontos)} faltam={len(faltam)}")
        if not a.apply: continue
        for numero, texto in faltam[:a.limite]:
            for modo, qtd in MODOS:
                atual = {"questoes": c["study_questions"], "flashcards": c["study_flashcards"],
                         "licoes": c["licoes"]}[modo].get(numero)
                if atual == qtd: continue
                corpo = {"tabela_nome": nome, "lei_nome": nome, "lei_slug": slug,
                         "lei_codigo": codigo, "artigo_numero": numero,
                         "artigo_texto": texto, "mode": modo}
                for tentativa in range(1, 4):
                    st, resp = req("POST", "/functions/v1/gerar-estudo", corpo)
                    print(f"  art {numero} {modo} HTTP {st} saved={resp.get('saved')} count={resp.get('count')}", flush=True)
                    if st == 200 and resp.get("saved") is True and resp.get("count") == qtd: break
                    if tentativa == 3: sys.exit(f"ERRO parou em {nome} art {numero} {modo}: {str(resp)[:300]}")
                    time.sleep(10 * tentativa)
                time.sleep(2)
        c = contagens(nome, codigo)
        prontos = [n for n, _ in uteis if c["study_questions"].get(n) == 10
                   and c["study_flashcards"].get(n) == 8 and c["licoes"].get(n) == 8]
        print(f"LOTE_OK {nome} prontos={len(prontos)}/{len(uteis)}")

if __name__ == "__main__":
    main()
