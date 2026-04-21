import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";

const STYLES = ["technical", "casual", "professional"] as const;
const LENGTHS = [
  { value: "short", label: "Curto (600–1000 palavras)" },
  { value: "medium", label: "Médio (1000–1500 palavras)" },
  { value: "long", label: "Longo (1500–2500 palavras)" },
] as const;
const TONES = [
  { value: "informative", label: "Informativo" },
  { value: "persuasive", label: "Persuasivo" },
  { value: "educational", label: "Educativo" },
] as const;

type Phase = "idle" | "retrieval" | "composition" | "refinement" | "ingestion" | "done" | "error";

const PHASE_ORDER: Phase[] = ["retrieval", "composition", "refinement", "ingestion"];

const PHASE_LABELS: Record<Phase, string> = {
  idle: "Pronto",
  retrieval: "🔍 Buscando contexto na base de conhecimento…",
  composition: "✍️  Redigindo rascunho inicial…",
  refinement: "🔄 Refinando e avaliando qualidade…",
  ingestion: "💾 Salvando post gerado…",
  done: "✅ Publicado com sucesso!",
  error: "❌ Erro na geração",
};

const PHASE_PCT: Record<Phase, number> = {
  idle: 0,
  retrieval: 18,
  composition: 45,
  refinement: 75,
  ingestion: 93,
  done: 100,
  error: 0,
};

export default function Generate() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState<(typeof STYLES)[number]>("technical");
  const [length, setLength] = useState<"short" | "medium" | "long">("medium");
  const [tone, setTone] = useState<"informative" | "persuasive" | "educational">("informative");
  const [categories, setCategories] = useState("");
  const [tags, setTags] = useState("");
  const [keywords, setKeywords] = useState("");

  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<Record<string, any> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    // Auth check
    fetch('/api/auth/status')
      .then(res => res.json())
      .then(data => { if (!data.authenticated) navigate('/admin/login'); })
      .catch(() => navigate('/admin/login'));
  }, [navigate]);

  useEffect(() => {
    if (!["idle", "done", "error"].includes(phase)) {
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  const isRunning = !["idle", "done", "error"].includes(phase);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    setResult(null);
    setError(null);
    setElapsed(0);
    setPhase("retrieval");

    const timers = [
      setTimeout(() => setPhase("composition"), 6000),
      setTimeout(() => setPhase("refinement"), 18000),
      setTimeout(() => setPhase("ingestion"), 50000),
    ];

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(), style, length, tone,
          categories: categories ? categories.split(",").map(c => c.trim()) : [],
          tags: tags ? tags.split(",").map(t => t.trim()) : [],
          keywords: keywords ? keywords.split(",").map(k => k.trim()) : [],
        }),
      });
      timers.forEach(clearTimeout);
      const data = await res.json();
      if (data.success) { setResult(data); setPhase("done"); }
      else { setError(data.error || "Erro desconhecido"); setPhase("error"); }
    } catch (err: any) {
      timers.forEach(clearTimeout);
      setError(err.message || "Erro de rede");
      setPhase("error");
    }
  }

  return (
    <div className="portal-container py-8 animate-fade-in">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <span className="category-badge text-xs tracking-widest">GERADOR DE CONTEÚDO</span>
          <h1 className="text-3xl font-black mt-1">
            Gerar Post com <span className="text-[var(--accent)]">IA</span>
          </h1>
          <p className="text-[var(--muted-foreground)] text-sm mt-2">
            O agente vai pesquisar, redigir e publicar automaticamente no portal.
          </p>
        </div>

        <hr className="section-divider mt-2" />

        <form onSubmit={handleSubmit} className="generate-form space-y-5">
          <div>
            <label htmlFor="gen-prompt">Tema / Prompt *</label>
            <textarea
              id="gen-prompt"
              rows={4}
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              disabled={isRunning}
              placeholder="Ex: Como a inteligência artificial está transformando o mercado financeiro em 2025"
              className="w-full disabled:opacity-50 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label htmlFor="gen-style">Estilo</label>
              <select id="gen-style" value={style} onChange={e => setStyle(e.target.value as any)} disabled={isRunning} className="w-full disabled:opacity-50">
                {STYLES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="gen-length">Tamanho</label>
              <select id="gen-length" value={length} onChange={e => setLength(e.target.value as any)} disabled={isRunning} className="w-full disabled:opacity-50">
                {LENGTHS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="gen-tone">Tom</label>
              <select id="gen-tone" value={tone} onChange={e => setTone(e.target.value as any)} disabled={isRunning} className="w-full disabled:opacity-50">
                {TONES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label htmlFor="gen-cats">Categorias</label>
              <input id="gen-cats" type="text" value={categories} onChange={e => setCategories(e.target.value)} disabled={isRunning} placeholder="Economia, IA" className="w-full disabled:opacity-50" />
            </div>
            <div>
              <label htmlFor="gen-tags">Tags</label>
              <input id="gen-tags" type="text" value={tags} onChange={e => setTags(e.target.value)} disabled={isRunning} placeholder="mercado, finanças" className="w-full disabled:opacity-50" />
            </div>
            <div>
              <label htmlFor="gen-kw">Palavras-chave (SEO)</label>
              <input id="gen-kw" type="text" value={keywords} onChange={e => setKeywords(e.target.value)} disabled={isRunning} placeholder="inteligência artificial" className="w-full disabled:opacity-50" />
            </div>
          </div>

          <button
            type="submit"
            disabled={isRunning || !prompt.trim()}
            className="btn btn-primary w-full py-3 text-sm font-bold tracking-widest uppercase disabled:opacity-40 disabled:cursor-not-allowed shadow-xl shadow-red-900/10"
          >
            {isRunning ? `⚙️  Gerando… ${fmt(elapsed)}` : "🚀 Gerar Post"}
          </button>
        </form>

        <AnimatePresence>
          {phase !== "idle" && (
            <motion.div
              key="progress"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 border border-[var(--border)] rounded p-5 bg-[var(--card)]"
            >
              <p className="text-sm font-semibold mb-3 tracking-wide">{PHASE_LABELS[phase]}</p>

              {phase !== "error" && (
                <div className="w-full bg-[var(--secondary)] rounded-full h-1.5 mb-4 overflow-hidden">
                  <motion.div
                    className="h-full bg-[var(--accent)] rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${PHASE_PCT[phase]}%` }}
                    transition={{ duration: 1.2, ease: "easeInOut" }}
                  />
                </div>
              )}

              <div className="flex gap-2 flex-wrap mb-4">
                {PHASE_ORDER.map(p => {
                  const currentIdx = PHASE_ORDER.indexOf(phase as any);
                  const pIdx = PHASE_ORDER.indexOf(p);
                  return (
                    <span
                      key={p}
                      className={`px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${
                        p === phase && phase !== "done"
                          ? "bg-[var(--accent)] text-white"
                          : currentIdx > pIdx || phase === "done"
                          ? "bg-[#0b1a0b] text-green-500"
                          : "bg-[var(--secondary)] text-[var(--muted-foreground)]"
                      }`}
                    >
                      {p === phase && phase !== "done" && "▶ "}{p}
                    </span>
                  );
                })}
              </div>

              {phase === "done" && result && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className="bg-[#0b1a0b] border border-green-900/50 rounded p-3">
                      <p className="text-green-500 text-[10px] font-black uppercase tracking-widest mb-1">ARQUIVO SALVO</p>
                      <p className="font-mono text-[10px] text-green-300 break-all">{result.filePath}</p>
                    </div>
                    <div className="bg-[var(--secondary)] border border-[var(--border)] rounded p-3">
                      <p className="text-[var(--muted-foreground)] text-[10px] font-black uppercase tracking-widest mb-1">ESTATÍSTICAS</p>
                      <p className="text-xs">{result.finalContent?.wordCount ?? 0} palavras · {result.iterations} iterações · {fmt(elapsed)}</p>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-1">
                    <Link to="/" className="btn btn-secondary text-sm py-2 px-4">← Ver portal</Link>
                    <button onClick={() => { setPhase("idle"); setResult(null); setPrompt(""); }} className="btn btn-primary text-sm py-2 px-4">
                      + Gerar outro
                    </button>
                  </div>
                </motion.div>
              )}

              {phase === "error" && error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#1a0b0b] border border-red-900/50 rounded p-4">
                  <p className="text-red-400 text-sm">{error}</p>
                  <button onClick={() => { setPhase("idle"); setError(null); }} className="btn btn-primary text-sm py-2 px-4 mt-3">
                    Tentar novamente
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
