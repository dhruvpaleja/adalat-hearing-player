import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import H from "./hearing.json";
import { easeOut, Arrow } from "./motion.jsx";

const WORDS = ["one tap away.", "in English and हिन्दी.", "on the order sheet."];
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Swap() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce()) return;
    const t = setInterval(() => setI((v) => (v + 1) % WORDS.length), 3000);
    return () => clearInterval(t);
  }, []);
  return (
    <span className="relative block overflow-hidden pb-[0.12em] text-amber">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={i} className="inline-flex flex-wrap whitespace-pre" initial="h" animate="s" exit="x">
          {WORDS[i].split(" ").map((w, k) => (
            <motion.span key={k} className={`inline-block whitespace-pre ${/[ऀ-ॿ]/.test(w) ? "deva font-semibold leading-[1.25] tracking-normal" : ""}`}
              variants={{ h: { y: "100%", opacity: 0, filter: "blur(8px)" }, s: { y: 0, opacity: 1, filter: "blur(0px)" }, x: { y: "-100%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.22, delay: k * 0.02, ease: "easeIn" } } }}
              transition={{ duration: 0.7, delay: k * 0.06, ease: easeOut }}>{w + (k < WORDS[i].split(" ").length - 1 ? " " : "")}</motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// Live: the hearing's own captions, running on their real word timings (silent).
function LiveCaption() {
  const [t, setT] = useState(12.4);
  useEffect(() => {
    if (reduce()) return;
    let raf, last = performance.now();
    const loop = (now) => { setT((v) => { const n = v + (now - last) / 1000; return n > H.enTotal ? 0 : n; }); last = now; raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  const si = Math.max(0, H.segs.findIndex((s) => t >= s.enS && t < s.enE + 0.45));
  const s = H.segs[si];
  const bars = 28;
  return (
    <div className="rounded-[18px] border border-white/10 bg-black/55 p-5 backdrop-blur-md sm:p-6">
      <div className="flex items-center justify-between text-[12px] text-white/55">
        <span className="flex items-center gap-2"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-amber" /></span>Transcribing · Civil Suit 214/2024</span>
        <span className="font-mono tnum">{String(Math.floor(t / 60)).padStart(2, "0")}:{String(Math.floor(t % 60)).padStart(2, "0")}</span>
      </div>
      <div className="mt-4 flex h-[26px] items-end gap-[3px]" aria-hidden>
        {Array.from({ length: bars }, (_, k) => {
          const h = 0.25 + Math.abs(Math.sin(t * 6 + k * 0.9) * Math.cos(t * 2.3 + k * 0.4));
          return <span key={k} className="w-full rounded-full bg-amber/80" style={{ height: `${Math.min(1, h) * 100}%` }} />;
        })}
      </div>
      <p className="mt-4 text-[12.5px] font-medium text-amber">{s.sp}</p>
      <p className="mt-1 min-h-[3.2em] text-[17px] leading-[1.5] text-white/90 sm:text-[18px]">
        {s.enW.map((w, k) => (
          <span key={si + "-" + k} className={`transition-colors duration-150 ${t >= w.s ? "text-white" : "text-white/30"}`}>{w.w} </span>
        ))}
      </p>
    </div>
  );
}

export default function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yImg = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const sImg = useTransform(scrollYProgress, [0, 1], [1.06, 1.16]);
  const yText = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const yCap = useTransform(scrollYProgress, [0, 1], [0, -60]);
  return (
    <section ref={ref} id="top" className="relative min-h-[100svh] overflow-hidden">
      <motion.div aria-hidden style={{ y: yImg, scale: sImg }} className="absolute inset-0">
        <img src="./img/court.jpg" alt="" className="h-full w-full object-cover" />
      </motion.div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,.72)_0%,rgba(10,10,10,.55)_40%,rgba(10,10,10,.96)_100%)]" />
      <div className="relative mx-auto grid min-h-[100svh] max-w-[1240px] grid-cols-[minmax(0,1fr)] items-end gap-10 px-5 pb-14 pt-[140px] sm:px-8 sm:pb-20 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
        <motion.div style={{ y: yText }}>
          <p className="rise text-[13px] font-medium text-white/70" style={{ animationDelay: ".02s" }}>For the Full Stack role: real-time playback for busy judges</p>
          <h1 className="rise kin mt-5 text-[clamp(46px,7vw,104px)] leading-[0.95]" style={{ animationDelay: ".08s" }}>
            <span className="block">Every word</span>
            <span className="block">of the hearing,</span>
            <Swap />
          </h1>
          <p className="rise mt-7 max-w-[520px] text-[17px] leading-[1.6] text-white/75" style={{ animationDelay: ".18s" }}>
            A working hearing player, built in your type and colours: real audio, word-level sync, English and Hindi on the same hearing, search, and one key to mark a line for the order sheet.
          </p>
          <div className="rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: ".26s" }}>
            <a href="#player" className="group inline-flex h-[50px] items-center justify-center gap-2 rounded-full bg-amber px-7 text-[15px] font-semibold text-ink transition hover:bg-amber2 active:scale-[.98]">Play the hearing <Arrow className="h-4 w-4 transition group-hover:translate-x-0.5" /></a>
            <a href="#bench" className="inline-flex h-[50px] items-center justify-center rounded-full border border-white/25 px-7 text-[15px] font-medium transition hover:bg-white/10">Why judges can drive it</a>
          </div>
        </motion.div>
        <motion.div style={{ y: yCap }}>
          <div className="rise" style={{ animationDelay: ".34s" }}><LiveCaption /></div>
        </motion.div>
      </div>
    </section>
  );
}
