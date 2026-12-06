import { SmoothScroll } from "./motion.jsx";
import Hero from "./Hero.jsx";
import Player from "./Player.jsx";
import { Nav, Press, Bench, Final } from "./Sections.jsx";

export default function App() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <Press />
        <Player />
        <Bench />
        <Final />
      </main>
    </>
  );
}
