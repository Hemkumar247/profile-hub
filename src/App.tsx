import { useEffect, useRef } from 'react';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Hero } from './components/Hero';
import { Nav } from './components/Nav';
import { Projects } from './components/Projects';
import { startEngine } from './three/engine';

export default function App() {
  const worldCanvas = useRef<HTMLCanvasElement>(null);
  const stageCanvas = useRef<HTMLCanvasElement>(null);
  const hero = useRef<HTMLElement>(null);
  const about = useRef<HTMLElement>(null);
  const contact = useRef<HTMLElement>(null);

  useEffect(() => {
    let stop: (() => void) | undefined;
    try {
      stop = startEngine({
        worldCanvas: worldCanvas.current!,
        stageCanvas: stageCanvas.current!,
        hero: hero.current!,
        about: about.current!,
        contact: contact.current!,
      });
      document.documentElement.classList.add('is-ready');
    } catch (err) {
      // No WebGL: the page still works, with a painted meadow backdrop instead.
      console.warn('3D scene unavailable', err);
      document.documentElement.classList.add('no-webgl', 'is-ready', 'is-arrived');
    }
    return () => stop?.();
  }, []);

  // Scroll reveals: blur-to-sharp, like the reference transitions.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.05 },
    );
    document.querySelectorAll('[data-reveal]').forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <Nav />
      <main>
        <Hero sectionRef={hero} canvasRef={worldCanvas} />
        <About sectionRef={about} />
        <Projects />
        <Contact sectionRef={contact} />
      </main>
      <canvas ref={stageCanvas} className="stage" aria-hidden="true" />
    </>
  );
}
