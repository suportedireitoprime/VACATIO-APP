import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Check, Crown, Headphones, Library, RotateCcw, Scale, Volume2, VolumeX } from "lucide-react";

type Answers = { nome: string; trabalho: string; idade: string; objetivo: string; uso: string };
const initial: Answers = { nome: "", trabalho: "", idade: "", objetivo: "", uso: "" };

const steps = [
  { speaker: "Professor", text: "Bem-vindo ao Vacatio. Antes de começar, queremos montar sua experiência do seu jeito. Como podemos chamar você?", field: "nome" as const, options: [] },
  { speaker: "Luna", text: "Muito bem. E hoje, você estuda, trabalha com Direito ou está se preparando para uma prova?", field: "trabalho" as const, options: ["Estudante", "Concurseiro", "Advogado", "Servidor", "Outro"] },
  { speaker: "Professor", text: "Para indicar o ritmo certo de estudo, qual é a sua faixa etária?", field: "idade" as const, options: ["Até 24 anos", "25 a 34 anos", "35 a 44 anos", "45 anos ou mais"] },
  { speaker: "Luna", text: "Qual resultado você quer alcançar primeiro com o aplicativo?", field: "objetivo" as const, options: ["Passar em concurso", "Estudar para a OAB", "Consultar leis no trabalho", "Aprender Direito"] },
  { speaker: "Professor", text: "As pessoas mais procuram leis atualizadas, biblioteca e pílulas em áudio. O que você mais vai usar?", field: "uso" as const, options: ["Leis e Vade Mecum", "Biblioteca", "Pílulas em áudio", "Tudo um pouco"] },
];

function Character({ female, active }: { female?: boolean; active: boolean }) {
  return (
    <div className={`relative w-36 sm:w-48 transition duration-500 ${active ? "scale-105 -translate-y-2" : "scale-95 opacity-80"}`} aria-label={female ? "Luna" : "Professor"}>
      <svg viewBox="0 0 200 260" className="w-full drop-shadow-2xl" role="img">
        <ellipse cx="100" cy="248" rx="62" ry="10" fill="#000" opacity=".35" />
        <path d="M45 248 C52 178 62 142 100 138 C138 142 148 178 155 248 Z" fill={female ? "#7c2d5e" : "#263f73"} />
        <path d="M72 145 L100 248 L128 145 L112 138 L100 190 L88 138 Z" fill={female ? "#f5d6a0" : "#e8e3d5"} />
        <path d="M58 160 C35 190 30 215 38 238" stroke="#c98d64" strokeWidth="18" strokeLinecap="round" fill="none" />
        <path d="M142 160 C165 190 170 215 162 238" stroke="#c98d64" strokeWidth="18" strokeLinecap="round" fill="none" />
        <circle cx="100" cy="92" r="48" fill="#d9a06f" />
        {female ? <path d="M48 92 C42 28 158 24 152 94 C160 145 145 166 132 150 C140 105 132 70 100 58 C68 70 60 105 68 150 C55 166 40 145 48 92Z" fill="#3b2118" /> : <>
          <path d="M52 88 C55 38 145 38 148 88 C132 62 68 62 52 88Z" fill="#e7e2d6" />
          <path d="M66 112 C72 160 128 160 134 112 C122 132 78 132 66 112Z" fill="#e7e2d6" />
        </>}
        <circle cx="82" cy="94" r="5" fill="#241914" /><circle cx="118" cy="94" r="5" fill="#241914" />
        <path d={active ? "M86 116 Q100 128 114 116" : "M88 118 Q100 124 112 118"} stroke="#7c3f2c" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M55 58 Q100 28 145 58" stroke="#d4af37" strokeWidth="8" fill="none" strokeLinecap="round" />
        {female && <circle cx="100" cy="151" r="10" fill="#d4af37" />}
      </svg>
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-amber-100">{female ? "Luna" : "Professor"}</div>
    </div>
  );
}

export default function AdminLaboratorioTriagem() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(initial);
  const [sound, setSound] = useState(false);
  const done = step >= steps.length;
  const current = steps[Math.min(step, steps.length - 1)];
  const narration = done ? `Pronto${answers.nome ? `, ${answers.nome}` : ""}. Seu Vacatio pode reunir Vade Mecum completo, leis atualizadas, biblioteca e pílulas em áudio em um só lugar. Você pode ver os planos ou continuar gratuito.` : current.text;
  const progress = useMemo(() => Math.round(((Math.min(step, steps.length)) / steps.length) * 100), [step]);

  useEffect(() => {
    if (!sound || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(narration);
    utterance.lang = "pt-BR"; utterance.rate = 1.01; utterance.pitch = !done && current.speaker === "Luna" ? 1.15 : 0.85;
    window.speechSynthesis.speak(utterance);
    return () => window.speechSynthesis.cancel();
  }, [narration, sound, done, current.speaker]);

  const choose = (value: string) => { setAnswers(a => ({ ...a, [current.field]: value })); setStep(s => s + 1); };
  const restart = () => { setAnswers(initial); setStep(0); };

  return (
    <main className="min-h-dvh overflow-hidden bg-[#120d18] text-white">
      <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 pb-6 pt-[calc(1rem+var(--sai-top,0px))]">
        <header className="flex items-center justify-between gap-3">
          <button onClick={() => navigate("/admin-funcoes")} className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10" aria-label="Voltar"><ArrowLeft /></button>
          <div className="text-center"><p className="text-xs font-bold uppercase tracking-[.25em] text-amber-300">Laboratório</p><h1 className="text-lg font-bold">Triagem de cadastro</h1></div>
          <button onClick={() => setSound(v => !v)} className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10" aria-label="Narração">{sound ? <Volume2 /> : <VolumeX />}</button>
        </header>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-amber-400 transition-[width] duration-500" style={{ width: `${done ? 100 : progress}%` }} /></div>

        <section className="relative mt-6 rounded-[2rem] border border-white/10 bg-gradient-to-b from-indigo-950 via-[#2a173d] to-[#17101f] px-5 pb-5 pt-6 shadow-2xl">
          <div className="absolute inset-x-8 top-5 flex justify-between opacity-30">{[0,1,2,3,4].map(i => <div key={i} className="h-28 w-3 rounded bg-amber-100" />)}</div>
          <div className="relative mx-auto max-w-2xl rounded-3xl bg-white px-5 py-4 text-center text-slate-900 shadow-xl">
            <p className="text-xs font-black uppercase tracking-widest text-red-700">{done ? "Professor e Luna" : current.speaker}</p>
            <p className="mt-2 text-lg font-semibold leading-snug sm:text-2xl">{narration}</p>
          </div>

          {!done ? (
            <div className="relative z-10 mx-auto mt-6 max-w-2xl">
              {current.options.length === 0 ? (
                <form onSubmit={e => { e.preventDefault(); if (answers.nome.trim()) setStep(1); }} className="flex gap-2">
                  <input autoFocus value={answers.nome} onChange={e => setAnswers(a => ({ ...a, nome: e.target.value }))} placeholder="Seu nome" className="min-h-14 flex-1 rounded-2xl border border-white/20 bg-black/40 px-4 text-lg outline-none placeholder:text-white/50 focus:border-amber-300" />
                  <button className="flex min-h-14 items-center gap-2 rounded-2xl bg-red-600 px-5 font-bold">Continuar <ArrowRight className="h-5 w-5" /></button>
                </form>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">{current.options.map(option => <button key={option} onClick={() => choose(option)} className="min-h-14 rounded-2xl border border-white/15 bg-white/10 px-4 text-left font-semibold transition hover:bg-white/20 active:scale-[.98]">{option}</button>)}</div>
              )}
              {step > 0 && <button onClick={() => setStep(s => s - 1)} className="mt-4 text-sm font-semibold text-white/70">Voltar pergunta</button>}
            </div>
          ) : (
            <div className="relative z-10 mx-auto mt-6 max-w-2xl">
              <div className="grid grid-cols-3 gap-3 text-center">
                {[{icon:Scale,label:"Vade Mecum completo"},{icon:Library,label:"Biblioteca"},{icon:Headphones,label:"Pílulas em áudio"}].map(({icon:Icon,label}) => <div key={label} className="rounded-2xl bg-white/10 p-4"><Icon className="mx-auto text-amber-300" /><p className="mt-2 text-xs font-bold sm:text-sm">{label}</p></div>)}
              </div>
              <div className="mt-4 rounded-2xl bg-black/30 p-4 text-sm text-white/85">
                <p className="flex items-center gap-2 font-bold text-white"><Check className="h-4 w-4 text-emerald-400" /> Prévia montada para {answers.nome || "você"}</p>
                <p className="mt-2">{answers.trabalho} · {answers.idade} · {answers.objetivo} · {answers.uso}. Nada foi cadastrado nesta prévia do Laboratório.</p>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button onClick={() => navigate("/assinatura")} className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-red-600 font-black"><Crown /> Ver planos</button>
                <button onClick={() => navigate("/")} className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white font-black text-slate-900"><BookOpen /> Continuar gratuito</button>
              </div>
              <button onClick={restart} className="mx-auto mt-4 flex items-center gap-2 text-sm font-semibold text-white/70"><RotateCcw className="h-4 w-4" /> Refazer prévia</button>
            </div>
          )}

          <div className="relative mt-2 flex items-end justify-center gap-4 sm:gap-16">
            <Character active={done || current.speaker === "Professor"} />
            <Character female active={done || current.speaker === "Luna"} />
          </div>
        </section>
        <p className="mt-4 text-center text-xs text-white/55">Prévia somente do Admin. Nenhuma resposta é salva ou cadastrada.</p>
      </div>
    </main>
  );
}
