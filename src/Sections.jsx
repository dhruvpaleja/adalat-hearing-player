import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { Reveal, easeOut, Arrow } from "./motion.jsx";

const MAIL = "mailto:chindhru@gmail.com?subject=Adalat%20AI%20full%20stack";

export function Nav() {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setSolid(v > 40));
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="bg-amber px-4 py-1.5 text-center text-[11px] font-medium text-ink sm:text-[12px]">Concept by Dhruv Paleja · not Adalat AI's official site</div>
      <motion.nav animate={{ backgroundColor: solid ? "rgba(10,10,10,0.82)" : "rgba(10,10,10,0)", borderColor: solid ? "#2a2926" : "rgba(42,41,38,0)" }} className="border-b backdrop-blur-[14px]">
        <div className="mx-auto flex h-[62px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <a href="#top" className="flex items-center gap-2.5 text-[17px] font-semibold tracking-[-0.02em]"><img src="./icon.svg" alt="" className="h-6 w-6" />adalat ai</a>
          <div className="flex items-center gap-1 text-[14px]">
            <a href="#player" className="hidden px-3 py-2 text-white/65 transition hover:text-white md:block">Player</a>
            <a href="#bench" className="hidden px-3 py-2 text-white/65 transition hover:text-white md:block">For the bench</a>
            <a href={MAIL} className="ml-2 rounded-full bg-amber px-4 py-2 font-semibold text-ink transition hover:bg-amber2">Talk to Dhruv</a>
          </div>
        </div>
      </motion.nav>
    </header>
  );
}

const PRESS = [
  ["andhra", "Andhra Pradesh mandates Adalat AI"],
  ["time100", "Utkarsh Saxena on TIME100 AI"],
  ["sikkim", "Sikkim goes fully paperless"],
  ["stanford", "A Stanford GSB case study"],
  ["nasdaq", "On the Nasdaq billboard"],
  ["indiaai", "IndiaAI Mission challenge winner"],
  ["harvard", "Harvard President's Innovation Challenge"],
  ["mozilla", "Arghya Bhattacharya, Mozilla Fellow"],
  ["google", "Google for Startups Accelerator"],
  ["anthropic", "Spotlighted at the Anthropic Builder Summit"],
  ["yc", "Y Combinator, Fall 2026"],
  ["pm", "Roundtable with the Prime Minister"],
];

export function Press() {
  const row = [...PRESS, ...PRESS];
  return (
    <section className="border-y border-line py-12 sm:py-14">
      <p className="px-5 text-center text-[13px] text-mute">Already in courtrooms, and in the news. From adalat.ai</p>
      <div className="marquee mt-7 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div className="track flex w-max gap-4 pl-4" style={{ animation: "ticker 70s linear infinite" }}>
          {row.map(([f, t], k) => (
            <figure key={k} className="w-[280px] shrink-0 overflow-hidden rounded-[16px] border border-line bg-ink2 sm:w-[340px]">
              <img src={`./img/${f}.jpg`} alt={t} loading="lazy" className="aspect-[1024/591] w-full object-cover" />
              <figcaption className="px-4 py-3 text-[13px] text-white/75">{t}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

const ROWS = [
  ["One hand, no mouse", "Space plays and pauses, the arrows skip five seconds, M marks the line. A judge can review a hearing while writing the order with the other hand.", ["Space", "←", "→", "M"]],
  ["Two languages, one place", "English and Hindi are separate recordings with their own word timings. Switching keeps you on the same line, so the bench never loses the thread.", ["EN", "हि"]],
  ["Marks become the order sheet", "Each marked line keeps its time and speaker, and copies out as clean notes for the daily order. Click a mark to hear it again.", ["Copy"]],
  ["Search that seeks", "Type a word, see every match light up, press Enter to jump to the next one. In both scripts.", ["/", "Enter"]],
];

export function Bench() {
  return (
    <section id="bench" className="border-t border-line px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[.8fr_1.2fr]">
        <Reveal>
          <p className="text-[13px] font-medium text-amber">For the bench</p>
          <h2 className="kin mt-3 text-[clamp(38px,4.8vw,70px)] leading-[0.98]">Built for a judge <span className="text-mute">with forty matters a day.</span></h2>
          <p className="mt-5 max-w-[430px] text-[16.5px] leading-[1.65] text-white/65">Your Full Stack listing asks for real-time audio playback and UX for busy judges. This is how I'd approach it, as working code rather than a slide.</p>
        </Reveal>
        <ol className="border-t border-line">
          {ROWS.map(([h, d, keys], k) => (
            <motion.li key={h} initial={{ opacity: 0, y: 18, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.9, delay: k * 0.05, ease: easeOut }}
              className="grid grid-cols-[minmax(0,1fr)] gap-3 border-b border-line py-7 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
              <div>
                <p className="text-[22px] font-semibold tracking-[-0.03em]">{h}</p>
                <p className="mt-2 max-w-[560px] text-[15.5px] leading-[1.6] text-mute">{d}</p>
              </div>
              <div className="flex items-start gap-1.5">
                {keys.map((x) => <kbd key={x} className={`min-w-[38px] rounded-[8px] border border-line border-b-[3px] bg-ink2 px-2.5 py-1.5 text-center font-mono text-[13px] text-paper ${/[ऀ-ॿ]/.test(x) ? "deva" : ""}`}>{x}</kbd>)}
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
      <Reveal className="mx-auto mt-16 max-w-[1240px]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 rounded-[20px] border border-line bg-ink2 p-6 sm:p-8 lg:grid-cols-[.6fr_1.4fr]">
          <p className="text-[20px] font-semibold tracking-[-0.03em]">What I'd build next, with your stack</p>
          <p className="text-[15.5px] leading-[1.65] text-white/70">Stream partial transcripts from a Go service over WebSocket so the player fills in while the hearing is still running; store marks and edits in Postgres against word ids; render the waveform from the real file on the server; and keep the whole thing usable on a court's slowest desktop.</p>
        </div>
      </Reveal>
    </section>
  );
}

export function Final() {
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative overflow-hidden rounded-[22px] bg-amber px-5 pb-10 pt-20 text-ink sm:rounded-[28px] sm:px-10 sm:pt-32">
        <div className="relative mx-auto max-w-[1200px]">
          <Reveal>
            <h2 className="kin max-w-[980px] text-[clamp(42px,6.8vw,104px)] leading-[0.95]">I'd like to build the real one with your team.</h2>
            <p className="mt-7 max-w-[580px] text-[17px] leading-[1.6] text-ink/75">5 years building web apps; I built Soul Yatri's NestJS API (157 Prisma models). Remote, can join immediately. The player is yours either way.</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href={MAIL} className="group inline-flex h-[50px] items-center justify-center gap-2 rounded-full bg-ink px-7 text-[15px] font-semibold text-paper transition hover:bg-ink3">Email Dhruv <Arrow className="h-4 w-4 transition group-hover:translate-x-0.5" /></a>
              <a href="https://github.com/dhruvpaleja" className="inline-flex h-[50px] items-center justify-center rounded-full border border-ink/25 px-7 text-[15px] font-medium transition hover:bg-ink/5">github.com/dhruvpaleja</a>
            </div>
          </Reveal>
          <div className="mt-24 flex flex-col justify-between gap-4 border-t border-ink/15 pt-7 text-[12px] leading-[1.6] text-ink/60 sm:flex-row">
            <span>Player and page by Dhruv Paleja</span>
            <span className="max-w-[640px] sm:text-right">Unsolicited concept, not affiliated with Adalat AI. Photos, press cards and the mark are Adalat AI's own, from adalat.ai. The hearing is fictional; voices are synthetic text-to-speech.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
