import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { SkipForward } from 'lucide-react';
import { Logo, name } from './Controls';
import { projects, screenshot } from './projects';
import { diskStyle, nextTake, numberLabel, takes } from './workbench';
import { animateIntro } from './introAnimation';
import './intro.css';

const key = 'kas-intros';

export function savedTake() {
  try {
    const value = sessionStorage.getItem(key);
    return value !== null && takes[Number(value)] ? Number(value) : null;
  } catch {
    return null;
  }
}

export function Intro({ take, index, finish }: { take: number; index: number; finish: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const project = projects[index];
  useLayoutEffect(() => {
    try {
      sessionStorage.setItem(key, String(nextTake(take)));
    } catch {
      /* Storage may be disabled. */
    }
    const intro = root.current!;
    const stop = animateIntro(intro, take, finish);
    const scroll = () => {
      if (window.scrollY > 2) finish();
    };
    const skip = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' && !event.metaKey && !event.ctrlKey && !event.altKey && !event.isComposing) {
        event.preventDefault();
        finish();
      }
    };
    document.addEventListener('keydown', skip);
    document.addEventListener('scroll', scroll);
    window.addEventListener('resize', finish);
    return () => {
      stop();
      document.removeEventListener('keydown', skip);
      document.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', finish);
    };
  }, [take, finish]);
  return (
    <div id="intro" ref={root}>
      <div className="stage" aria-hidden="true">
        <div className="orbit-grid"></div>
        <div className="dawn"></div>
        <div className="camera">
          <canvas width="900" height="720"></canvas>
          <img className="still" src="/feathered.webp" alt="" />
          <div className="monitor">
            <div className="splash">
              <div className="badge">
                <Logo />
              </div>
              <span>{name}</span>
              <div className="meter">
                <i />
              </div>
            </div>
            <img className="project-image" src={screenshot(project)} alt="" />
          </div>
        </div>
        <div className="bot">
          <img src="/rover.webp" alt="" />
          <i />
        </div>
        <div className="cartridge" style={diskStyle(project) as CSSProperties}>
          <i />
          <b>
            <small>
              {numberLabel(index)} / {projects.length}
            </small>
            <strong style={{ fontSize: project.title.length > 16 ? 24 : 30 }}>{project.title}</strong>
            <span>
              <Logo />
            </span>
          </b>
        </div>
        <div className="chapter">
          <span>
            {numberLabel(take)} / {numberLabel(takes.length - 1)}
          </span>
          <strong>{takes[take].title}</strong>
        </div>
        <div className="elapsed"></div>
      </div>
      <button onClick={finish}>
        Skip intro <SkipForward size={18} aria-hidden />
      </button>
    </div>
  );
}
