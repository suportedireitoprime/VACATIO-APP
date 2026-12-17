// Grade push 2h 7h-21h BRT. Autossuficiente, sem _shared/esm.sh.
import { createClient } from "npm:@supabase/supabase-js@2";
import PILULAS from "./pilulas.json" with { type: "json" };
import { blogUrl, diaBrt, escolherItem, montarItemBoletim, type ItemGrade } from "./selecao.ts";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type"};
const SLOTS:Record<number,{slot:string;type:string;title:string;url:string;body:(item:string)=>string}> = {
 7:{slot:"07h",type:"boletim_juridico",title:"⚖️ Saiu o boletim jurídico de hoje",url:"/boletins",body:(i)=>`${i}. Toque para ouvir o boletim completo com narração.`},
 9:{slot:"09h",type:"blog",title:"📚 3 minutos que valem por uma aula",url:"/blog",body:(i)=>`"${i}". Leitura rápida e direta ao ponto. Toque para ler agora e sair sabendo.`},
 11:{slot:"11h",type:"pilula",title:"🎧 Aprenda um artigo em 2 minutos",url:"/pilulas",body:(i)=>`${i}, explicado para qualquer pessoa entender. Toque e ouça onde estiver.`},
 13:{slot:"13h",type:"boletim_noticias",title:"📰 O jurídico de hoje, resumido para você",url:"/boletins-noticias",body:(i)=>`${i}. Toque para ver as principais notícias do dia sem perder tempo.`},
 15:{slot:"15h",type:"livro",title:"📖 Um clássico esperando por você",url:"/biblioteca",body:(i)=>`"${i}" está na sua Biblioteca. Toque para abrir e ler um trecho hoje.`},
 17:{slot:"17h",type:"pilula",title:"🎧 Fim de tarde, mais um artigo na cabeça",url:"/pilulas",body:(i)=>`${i} em áudio curto e claro. Toque para ouvir e fixar de verdade.`},
 19:{slot:"19h",type:"blog",title:"🌙 Para fechar o dia sabendo mais",url:"/blog",body:(i)=>`"${i}". Toque para ler com calma e terminar o dia um passo à frente.`},
 21:{slot:"21h",type:"livro",title:"🌙 Antes de dormir, um clássico para você",url:"/biblioteca",body:(i)=>`"${i}" está na sua Biblioteca. Toque para ler um trecho e fechar o dia bem.`},
};
type Item=ItemGrade;
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS") return new Response(null,{headers:cors});
 const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
 const log=async(x:any)=>{try{await db.from("push_delivery_log").insert(x)}catch{}};
 try{
  const body=await req.json().catch(()=>({}));
  const hourBrt=Number(body.hour ?? new Intl.DateTimeFormat("en-US",{hour:"numeric",hour12:false,timeZone:"America/Sao_Paulo"}).format(new Date()));
  const cfg=SLOTS[hourBrt]||SLOTS[11];
  // pool
  let pool:Item[]=[];
  if(cfg.type==="pilula") pool=(PILULAS as Item[]).map(p=>({...p,tema:p.id.split("-")[0]}));
  else if(cfg.type==="blog"){
    const {data}=await db.from("blog_edicao_posts").select("id,titulo,imagem_url,categoria").eq("publicado",true).order("data_publicacao",{ascending:false}).limit(1000);
    pool=(data||[]).map((p:any)=>({id:String(p.id),title:p.titulo,url:blogUrl(String(p.id)),tema:p.categoria||undefined,image:p.imagem_url||undefined}));
  } else if(cfg.type==="boletim_juridico"||cfg.type==="boletim_noticias"){
    const tipo=cfg.type==="boletim_noticias"?"noticias":"juridico";
    const {data}=await db.from("boletins_juridicos").select("id,tipo,titulo,subtitulo,status,roteiro_json").eq("tipo",tipo).eq("data_ref",diaBrt(new Date().toISOString())).eq("status","pronto").order("created_at",{ascending:false}).limit(1);
    const item=data?.[0]?montarItemBoletim(data[0]):null;
    if(item) pool=[item];
  } else if(cfg.type==="livro"){
    const {data}=await db.from("biblioteca_classicos").select("id,titulo,capa_url").limit(200);
    pool=(data||[]).map((p:any)=>({id:String(p.id),title:p.titulo||"Livro da Biblioteca",url:"/biblioteca",image:p.capa_url||undefined}));
  }
  if(!pool.length && (cfg.type==="boletim_juridico"||cfg.type==="boletim_noticias")){
    await log({content_type:cfg.type,slot:cfg.slot,status:"skipped",error_code:"boletim_nao_pronto"});
    return new Response(JSON.stringify({ok:true,slot:cfg.slot,type:cfg.type,users:0,sent:0,skipped:0,errors:0,motivo:"boletim_nao_pronto"}),{headers:{...cors,"Content-Type":"application/json"}});
  }
  if(!pool.length) pool=[{id:`${cfg.type}-${cfg.slot}-${new Date().toISOString().slice(0,10)}`,title:cfg.title,url:cfg.url}];
  const {data:tokens}=await db.from("device_tokens").select("user_id").is("invalidated_at",null).limit(50000);
  const users=[...new Set((tokens||[]).map((t:any)=>t.user_id).filter(Boolean))];
  let sent=0,skipped=0,errors=0;
  for(const uid of users){
    let histRes=await db.from("push_content_history").select("content_id,content_tema,sent_at,status").eq("user_id",uid).eq("content_type",cfg.type);
    if(histRes.error) histRes=await db.from("push_content_history").select("content_id,sent_at,status").eq("user_id",uid).eq("content_type",cfg.type);
    const escolha=escolherItem(pool,histRes.data||[]);
    const item=escolha.item;
    if(!item){skipped++;await log({user_id:uid,content_type:cfg.type,slot:cfg.slot,status:"skipped",error_code:escolha.motivo});continue;}
    // Trava de um envio por pessoa por slot no dia, 2026-12-17.
    // Segunda chamada no mesmo horario nao manda nada. Se a trava
    // falhar por erro, segue o envio para nao calar a grade.
    const claim=await db.rpc("claim_push_slot",{p_user:uid,p_slot:cfg.slot});
    if(!claim.error && claim.data===false){skipped++;await log({user_id:uid,content_type:cfg.type,content_id:item.id,slot:cfg.slot,status:"skipped",error_code:"slot_ja_enviado_hoje"});continue;}
    const {data:camp}=await db.from("push_campaigns").insert({title:item.pushTitle||cfg.title,body:item.pushBody||cfg.body(item.title),url:item.url,image_url:item.image||null,tipo:cfg.type,automation_key:`grade-2h-${cfg.slot}`,status:"sending",audience:{user_ids:[uid]}}).select("id").single();
    const campaign_id=camp?.id||null;
    let histIns=await db.from("push_content_history").insert({user_id:uid,content_type:cfg.type,content_id:item.id,content_title:item.title,content_tema:item.tema||null,content_url:item.url,slot:cfg.slot,campaign_id,status:"sent"});
    if(histIns.error && /content_tema|content_url/.test(histIns.error.message||"")) histIns=await db.from("push_content_history").insert({user_id:uid,content_type:cfg.type,content_id:item.id,content_title:item.title,slot:cfg.slot,campaign_id,status:"sent"});
    const histErr=histIns.error;
    if(histErr){skipped++;continue;}
    const res=await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/send-push`,{method:"POST",
      headers:{"Content-Type":"application/json","Authorization":`Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`},
      body:JSON.stringify({campaign_id,title:item.pushTitle||cfg.title,body:item.pushBody||cfg.body(item.title),url:item.url,image:item.image,audience:{user_ids:[uid]},data:{content_type:cfg.type,content_id:item.id,content_tema:item.tema||"",slot:cfg.slot}})});
    const out=await res.json().catch(()=>({}));
    if(!res.ok||out.failed>0){errors++;
      await db.from("push_content_history").update({status:"error",error_code:String(res.status),error_message:JSON.stringify(out).slice(0,500)}).eq("user_id",uid).eq("content_type",cfg.type).eq("content_id",item.id);
      await log({user_id:uid,content_type:cfg.type,content_id:item.id,slot:cfg.slot,campaign_id,status:"error",error_code:String(res.status),error_message:JSON.stringify(out).slice(0,500)});
    } else {sent++;await log({user_id:uid,content_type:cfg.type,content_id:item.id,slot:cfg.slot,campaign_id,status:"sent"});}
  }
  return new Response(JSON.stringify({ok:true,slot:cfg.slot,type:cfg.type,users:users.length,sent,skipped,errors}),{headers:{...cors,"Content-Type":"application/json"}});
 }catch(e){
  await log({status:"error",error_code:"grade_exception",error_message:String((e as Error).message).slice(0,500)});
  return new Response(JSON.stringify({error:String((e as Error).message)}),{status:500,headers:{...cors,"Content-Type":"application/json"}});
 }
});
