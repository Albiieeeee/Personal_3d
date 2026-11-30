import { useEffect } from 'react';
import { director } from './engine/director';
import { Stage } from './components/Stage';
import { Chrome, Preloader } from './components/Chrome';
import { Hero, HeroBack } from './scenes/Hero';
import { About, AboutBack } from './scenes/About';
import { Work, WorkBack } from './scenes/Work';
import { Journey, JourneyBack } from './scenes/Journey';
import { Skills, SkillsOrbitLayers } from './scenes/Skills';
import { Awards } from './scenes/Awards';
import { Contact, ContactBack } from './scenes/Contact';

export function App() {
  useEffect(() => {
    director.init();
    const unsub = director.subscribe((state) => {
      (window as unknown as { __directorState?: typeof state }).__directorState = state;
    });
    (window as unknown as { __director?: typeof director }).__director = director;

    return () => {
      unsub();
      director.destroy();
    };
  }, []);

  return (
    <>
      <div className="layer-back" aria-hidden="true">
        <HeroBack />
        <AboutBack />
        <WorkBack />
        <JourneyBack />
        <SkillsOrbitLayers layer="back" />
        <ContactBack />
      </div>

      <Stage />

      <div className="layer-front" aria-hidden="true">
        <SkillsOrbitLayers layer="front" />
      </div>

      <main className="main-sections">
        <Hero />
        <About />
        <Work />
        <Journey />
        <Skills />
        <Awards />
        <Contact />
      </main>

      <Chrome />
      <Preloader onReady={() => {}} />
    </>
  );
}

export default App;
