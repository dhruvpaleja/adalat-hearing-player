import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import H from "./hearing.json";
import PEAKS from "./peaks.json";
import { Reveal, easeOut } from "./motion.jsx";

const fmt = (x) => `${String(Math.floor(Math.max(0, x) / 60)).padStart(2, "0")}:${String(Math.floor(Math.max(0, x) % 60)).padStart(2, "0")}`;
const RATES = [0.75, 1, 1.25, 1.5, 2];
const SPEAKERS = [...new Set(H.segs.map((s) => s.sp))];

function Icon({ playing }) {
  return playing ? (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
  );
}

export default function Player() {
  const audio = useRef(null);
  const box = useRef(null);
  const root = useRef(null);
  const q = useRef(null);
  const [lang, setLang] = useState("en");
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [marks, setMarks] = useState([]);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [inView, setInView] = useState(false);
  const pending = useRef(null);
  const total = H[lang + "Total"];

  const si = useMemo(() => H.segs.findIndex((s) => t >= s[lang + "S"] && t < s[lang + "E"] + 0.45), [t, lang]);
  const wi = si >= 0 ? H.segs[si][lang + "W"].findIndex((w) => t >= w.s && t < w.e + 0.08) : -1;

  // rAF clock while playing, so the word highlight is smooth.
  useEffect(() => {
    if (!playing) return;
    let raf;
    const loop = () => { if (audio.current) setT(audio.current.currentTime); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => { if (audio.current) audio.current.playbackRate = rate; }, [rate, lang]);

  // Keep the current line in view inside the transcript box only.
  useEffect(() => {
    if (si < 0 || !box.current) return;
    const el = box.current.querySelector(`[data-seg="${si}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect(), R = box.current.getBoundingClientRect();
    if (r.top < R.top + 8 || r.bottom > R.bottom - 8) box.current.scrollTo({ top: box.current.scrollTop + (r.top - R.top) - 24, behavior: "smooth" });
  }, [si]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const seek = useCallback((x) => {
    const a = audio.current; if (!a) return;
    a.currentTime = Math.min(Math.max(0, x), total - 0.05); setT(a.currentTime);
  }, [total]);

  const toggle = useCallback(() => {
    const a = audio.current; if (!a) return;
    if (a.paused) { if (a.currentTime >= total - 0.1) a.currentTime = 0; a.play().then(() => setPlaying(true)).catch(() => {}); }
    else { a.pause(); setPlaying(false); }
  }, [total]);

  // Switching language keeps your place: jump to the same line in the other recording.
  const switchLang = (l) => {
    if (l === lang) return;
    const cur = si >= 0 ? si : Math.max(0, H.segs.findIndex((s) => s[lang + "S"] > t) - 1);
    pending.current = { at: H.segs[Math.max(0, cur)][l + "S"], play: playing };
    setPlaying(false);
    setLang(l);
  };
  const onLoaded = () => {
    const a = audio.current; if (!a) return;
    a.playbackRate = rate;
    if (pending.current) { a.currentTime = pending.current.at; setT(pending.current.at); if (pending.current.play) a.play().then(() => setPlaying(true)).catch(() => {}); pending.current = null; }
  };

  const mark = useCallback(() => {
    if (si < 0) return;
    setMarks((m) => (m.includes(si) ? m : [...m, si].sort((a, b) => a - b)));
  }, [si]);

  useEffect(() => {
    const onKey = (e) => {
      if (!inView) return;
      if (e.target === q.current) { if (e.key === "Escape") q.current.blur(); return; }
      if (e.target.closest && e.target.closest("input,textarea,select")) return;
      if (e.code === "Space") { e.preventDefault(); toggle(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); seek((audio.current?.currentTime || 0) + 5); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); seek((audio.current?.currentTime || 0) - 5); }
      else if (e.key === "m" || e.key === "M") mark();
      else if (e.key === "/") { e.preventDefault(); q.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView, toggle, seek, mark]);

  const v = query.trim().toLowerCase();
  const hits = useMemo(() => {
    if (!v) return [];
    const out = [];
    H.segs.forEach((s, i) => s[lang + "W"].forEach((w, j) => { if (w.w.toLowerCase().includes(v)) out.push([i, j, w.s]); }));
    return out;
  }, [v, lang]);
  const nextHit = () => { if (!hits.length) return; const h = hits.find((x) => x[2] > t + 0.05) || hits[0]; seek(h[2]); };

  const notes = marks.map((i) => `[${fmt(H.segs[i][lang + "S"])}] ${H.segs[i].sp}: ${H.segs[i][lang]}`).join("\n");
  const copyNotes = () => { navigator.clipboard?.writeText(`Civil Suit No. 214/2024 · marked lines\n${notes}`).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const peaks = PEAKS[lang];
  const p = t / total;

  return (
    <section id="player" ref={root} className="px-3 py-20 sm:px-5 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-2 sm:px-3">
        <Reveal className="max-w-[820px]">
          <p className="text-[13px] font-medium text-amber">The player</p>
          <h2 className="kin mt-3 text-[clamp(38px,5.2vw,76px)] leading-[0.98]">Press play. <span className="text-mute">Click any word.</span></h2>
          <p className="mt-5 max-w-[600px] text-[17px] leading-[1.6] text-white/70">A sample hearing with real audio in two languages. Every word carries its own start time, so the transcript, the waveform and the order sheet all point at the same second.</p>
        </Reveal>
      </div>

      <Reveal delay={0.08} className="mx-auto mt-12 max-w-[1240px]">
        <div className="overflow-hidden rounded-[22px] border border-line bg-ink2 shadow-[0_60px_120px_-60px_rgba(253,183,46,.25)]">
          <div className="flex flex-col gap-4 border-b border-line px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[15px] font-semibold tracking-[-0.01em]">Civil Suit No. 214/2024 · examination of witness</p>
              <p className="mt-0.5 text-[12.5px] text-mute">Fictional hearing written for this demo · synthetic voices</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-full border border-line bg-ink p-1 text-[13px]">
                {[["en", "English"], ["hi", "हिन्दी"]].map(([k, l]) => (
                  <button key={k} type="button" onClick={() => switchLang(k)} aria-pressed={lang === k} className={`relative rounded-full px-4 py-1.5 font-medium ${k === "hi" ? "deva" : ""}`}>
                    {lang === k && <motion.span layoutId="lang" className="absolute inset-0 rounded-full bg-paper" transition={{ duration: 0.4, ease: easeOut }} />}
                    <span className={`relative ${lang === k ? "text-ink" : "text-mute"}`}>{l}</span>
                  </button>
                ))}
              </div>
              <label className="flex h-[38px] min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-ink px-3 text-[13px] sm:w-[250px] sm:flex-none">
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                <input ref={q} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && nextHit()} placeholder={lang === "en" ? "Search the hearing  /" : "सुनवाई में खोजें  /"} aria-label="Search the hearing" className={`w-full min-w-0 bg-transparent outline-none placeholder:text-mute ${lang === "hi" ? "deva" : ""}`} />
                {v && <span className="shrink-0 text-[12px] text-mute tnum">{hits.length}</span>}
              </label>
            </div>
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_320px]">
            <div ref={box} data-lenis-prevent className="thin-scroll max-h-[58vh] overflow-y-auto px-3 py-4 sm:max-h-[540px] sm:px-5">
              {H.segs.map((s, i) => {
                const cur = i === si;
                return (
                  <div key={i} data-seg={i} className={`grid grid-cols-[minmax(0,1fr)] gap-1 rounded-[14px] px-3 py-3.5 transition-colors duration-300 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-5 ${cur ? "bg-amberSoft/70" : ""}`}>
                    <div className="flex items-baseline gap-3 sm:block">
                      <p className={`text-[13px] font-semibold ${cur ? "text-amber" : "text-white/80"}`}>{s.sp}</p>
                      <button type="button" onClick={() => seek(s[lang + "S"])} className="font-mono text-[12px] text-mute hover:text-amber">{fmt(s[lang + "S"])}</button>
                      {marks.includes(i) && <span className="ml-2 rounded-[4px] bg-amber px-1.5 py-0.5 text-[10.5px] font-semibold text-ink inline-block align-middle">marked</span>}
                    </div>
                    <p className={`text-[16.5px] leading-[1.7] ${lang === "hi" ? "deva text-[16px]" : ""}`}>
                      {s[lang + "W"].map((w, j) => {
                        const now = cur && j === wi;
                        const hit = v && w.w.toLowerCase().includes(v);
                        return (
                          <span key={j}>
                            <button type="button" onClick={() => seek(w.s)} className={`rounded-[3px] px-[1px] transition-colors duration-100 ${now ? "bg-amber text-ink" : hit ? "bg-amber/25 text-amber2 ring-1 ring-amber/60" : cur && t > w.e ? "text-white" : cur ? "text-white/55" : "text-white/80 hover:bg-white/10"}`}>{w.w}</button>{" "}
                          </span>
                        );
                      })}
                    </p>
                  </div>
                );
              })}
            </div>

            <aside className="border-t border-line p-5 lg:border-l lg:border-t-0">
              <div className="flex items-center justify-between">
                <p className="text-[12.5px] font-semibold uppercase tracking-[0.08em] text-mute">Order sheet</p>
                {marks.length > 0 && <button type="button" onClick={copyNotes} className="rounded-full border border-line px-3 py-1 text-[12px] font-medium transition hover:border-amber hover:text-amber">{copied ? "Copied" : "Copy notes"}</button>}
              </div>
              <ul className="mt-3 grid gap-2">
                <AnimatePresence initial={false}>
                  {marks.length === 0 && (
                    <motion.li key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-[12px] border border-dashed border-line px-3 py-3 text-[13.5px] leading-[1.55] text-mute">
                      Press <kbd className="rounded border border-line border-b-2 px-1.5 font-mono text-[12px] text-paper">M</kbd> while a line plays, or tap <span className="text-paper">Mark line</span>, to add it here.
                    </motion.li>
                  )}
                  {marks.map((i) => (
                    <motion.li key={i} layout initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: easeOut }}>
                      <div className="group flex items-start gap-2 rounded-[12px] border border-line bg-ink px-3 py-2.5 text-[13.5px] leading-[1.45] transition hover:border-amber/60">
                        <button type="button" onClick={() => seek(H.segs[i][lang + "S"])} className="min-w-0 flex-1 text-left">
                          <span className="mr-2 font-mono text-[11.5px] text-amber">{fmt(H.segs[i][lang + "S"])}</span>
                          <span className="text-white/60">{H.segs[i].sp.split(" (")[0]}:</span> <span className={lang === "hi" ? "deva" : ""}>{H.segs[i][lang]}</span>
                        </button>
                        <button type="button" aria-label="Remove mark" onClick={() => setMarks((m) => m.filter((x) => x !== i))} className="shrink-0 px-1 text-mute hover:text-paper">×</button>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              <p className="mt-6 text-[12.5px] font-semibold uppercase tracking-[0.08em] text-mute">Jump to speaker</p>
              <ul className="mt-3 grid gap-1.5">
                {SPEAKERS.map((sp) => {
                  const turns = H.segs.filter((s) => s.sp === sp);
                  const go = () => { const n = turns.find((s) => s[lang + "S"] > t + 0.2) || turns[0]; seek(n[lang + "S"]); };
                  return (
                    <li key={sp}><button type="button" onClick={go} className="flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-left text-[13.5px] transition hover:bg-white/5"><span>{sp}</span><span className="text-[12px] text-mute tnum">{turns.length} {turns.length === 1 ? "turn" : "turns"}</span></button></li>
                  );
                })}
              </ul>
            </aside>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line bg-ink px-4 py-3.5 sm:flex-nowrap sm:gap-4 sm:px-5">
            <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-amber text-ink transition hover:bg-amber2 active:scale-95"><Icon playing={playing} /></button>
            <div role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(total)} aria-valuenow={Math.round(t)} tabIndex={0}
              onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek(((e.clientX - r.left) / r.width) * total); }}
              className="relative flex h-[44px] min-w-0 flex-1 cursor-pointer items-center gap-[2px]">
              {peaks.map((h, k) => (
                <span key={k} className={`flex-1 rounded-full transition-colors duration-150 ${k / peaks.length < p ? "bg-amber" : "bg-white/20"} ${k % 2 ? "hidden sm:block" : ""}`} style={{ height: `${Math.max(8, h * 100)}%` }} />
              ))}
            </div>
            <span className="order-last w-full text-right font-mono text-[12.5px] text-white/60 tnum sm:order-none sm:w-auto">{fmt(t)} / {fmt(total)}</span>
            <div className="hidden items-center rounded-full border border-line p-0.5 text-[12px] md:flex">
              {RATES.map((r) => (
                <button key={r} type="button" onClick={() => setRate(r)} className={`rounded-full px-2 py-1 font-mono ${rate === r ? "bg-paper text-ink" : "text-mute hover:text-paper"}`}>{r}×</button>
              ))}
            </div>
            <button type="button" onClick={mark} disabled={si < 0} className="h-[38px] shrink-0 rounded-full border border-line px-4 text-[13px] font-medium transition hover:border-amber hover:text-amber disabled:opacity-40">Mark line</button>
          </div>
          <audio ref={audio} src={`./audio/hearing-${lang}.mp3`} preload="metadata" onLoadedMetadata={onLoaded} onEnded={() => setPlaying(false)} onPause={() => setPlaying(false)} onTimeUpdate={(e) => !playing && setT(e.currentTarget.currentTime)} />
        </div>
        <p className="mt-4 px-2 text-[13px] text-mute">
          <kbd className="rounded border border-line border-b-2 px-1.5 font-mono text-[11.5px] text-paper">Space</kbd> play or pause · <kbd className="rounded border border-line border-b-2 px-1.5 font-mono text-[11.5px] text-paper">←</kbd> <kbd className="rounded border border-line border-b-2 px-1.5 font-mono text-[11.5px] text-paper">→</kbd> 5 seconds · <kbd className="rounded border border-line border-b-2 px-1.5 font-mono text-[11.5px] text-paper">M</kbd> mark the line · <kbd className="rounded border border-line border-b-2 px-1.5 font-mono text-[11.5px] text-paper">/</kbd> search, Enter for the next match
        </p>
      </Reveal>
    </section>
  );
}
