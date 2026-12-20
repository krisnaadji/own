import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Grid2x2,
} from 'lucide-react';
import { projects, screenshot, type Project } from './projects';
import { projectIndex } from './sceneControls';
import './showcase.css';

type Props = {
  index: number;
  select: (index: number) => void;
  step: (amount: number) => void;
  open: (project: Project, trigger: HTMLElement) => void;
};

function Console({ index, open, step }: Pick<Props, 'index' | 'open' | 'step'>) {
  const project = projects[index];
  const drag = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);

  function tilt(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    const target = e.currentTarget;
    const bounds = target.getBoundingClientRect();
    target.style.setProperty('--pitch', (0.5 - (e.clientY - bounds.top) / bounds.height) * 12 + 'deg');
    target.style.setProperty('--yaw', ((e.clientX - bounds.left) / bounds.width - 0.5) * 16 + 'deg');
  }

  return (
    <div
      className="console-space"
      onPointerMove={tilt}
      onPointerLeave={({ currentTarget }) => {
        currentTarget.style.removeProperty('--pitch');
        currentTarget.style.removeProperty('--yaw');
      }}
    >
      <div className="console">
        <div className="grip left-grip">
          <span className="led" />
          <div className="rocker">
            <button aria-label="Previous on D-pad" onClick={() => step(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label="Next on D-pad" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </div>
          <span className="ports" />
        </div>
        <div className="bezel">
          <button
            className="screen"
            aria-label={'Inspect ' + project.title}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              suppressClick.current = false;
              drag.current = { x: e.clientX, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerCancel={(e) => {
              if (e.isPrimary) drag.current = null;
            }}
            onPointerUp={(e) => {
              if (!e.isPrimary || drag.current === null) return;
              const dx = e.clientX - drag.current.x;
              const dy = e.clientY - drag.current.y;
              drag.current = null;
              suppressClick.current =
                Math.hypot(dx, dy) > 12 ||
                !e.currentTarget.contains(document.elementFromPoint(e.clientX, e.clientY));
              if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
            }}
            onClick={(e) => {
              if (!suppressClick.current || e.detail === 0) open(project, e.currentTarget);
            }}
          >
            <img
              key={project.id}
              src={screenshot(project)}
              alt={project.screens[0].alt}
              draggable={false}
              fetchPriority="high"
            />
          </button>
        </div>
        <div className="grip right-grip">
          <img src="/kas.svg" alt="" />
          <button
            className="cap expand"
            title="Open project"
            aria-label="Open project"
            onClick={(e) => open(project, e.currentTarget)}
          >
            <Maximize2 />
          </button>
          <button
            className="cap advance"
            title="Next project"
            aria-label="Advance on console"
            onClick={() => step(1)}
          >
            <ArrowRight />
          </button>
          <span className="ports" />
        </div>
      </div>
    </div>
  );
}

export default function Showcase({ index, select, step, open }: Props) {
  const project = projects[index];
  const strip = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  useEffect(() => {
    const track = strip.current!;
    const item = track.children[index] as HTMLButtonElement;
    track.scrollLeft = item.offsetLeft - (track.clientWidth - item.offsetWidth) / 2;
  }, [index]);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')
      )
        return;
      if (document.activeElement !== document.body && !stage.current?.contains(document.activeElement))
        return;
      if (stage.current!.getBoundingClientRect().bottom < window.innerHeight / 2) return;
      e.preventDefault();
      const direction = e.key === 'ArrowRight' ? 1 : -1;
      const frames = strip.current!;
      if (frames.contains(document.activeElement)) {
        const focused = Array.from(frames.children).indexOf(document.activeElement!);
        const next = projectIndex(focused, direction, projects.length);
        (frames.children[next] as HTMLButtonElement).focus();
        select(next);
      } else {
        step(direction);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [select, step]);

  return (
    <section
      className="showcase"
      id="top"
      tabIndex={-1}
      aria-label="Selected work"
      aria-roledescription="carousel"
      ref={stage}
      style={{ '--sky': project.theme } as CSSProperties}
    >
      <div className="sky-art" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <header className="site-header wrap">
        <a
          className="wordmark"
          href="#top"
          aria-label="Krisna Adji Syahputra, Software Engineer, home"
          onClick={() => select(0)}
        >
          <img src="/kas.svg" alt="KAS" />
          <span>
            Krisna Adji Syahputra<small>Software Engineer</small>
          </span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#projects">
            Projects <sup>{projects.length}</sup>
          </a>
          <a href="#about">About</a>
          <a href="https://github.com/krisnaadji" target="_blank" rel="noreferrer" className="github-nav">
            GitHub <ArrowUpRight size={17} />
          </a>
        </nav>
      </header>
      <div className="feature wrap">
        <div className="feature-info">
          <div className="feature-copy" aria-live="polite" aria-atomic="true">
            <div className="feature-kind">
              <span className="pixel" /> {project.kind}
            </div>
            <h1 key={index} className={'ts-title title title-' + project.id}>
              {project.title}
            </h1>
            <p>{project.description}</p>
          </div>
          <button className="action-link project-name" onClick={(e) => open(project, e.currentTarget)}>
            View project <ArrowUpRight size={21} />
          </button>
        </div>
        <Console index={index} open={open} step={step} />
      </div>
      <div className="reel wrap">
        <div className="position">
          {String(index + 1).padStart(2, '0')} <span>/ {projects.length}</span>
        </div>
        <div className="film">
          <button className="icon-button" aria-label="Previous project" onClick={() => step(-1)}>
            <ArrowLeft />
          </button>
          <div className="frames" ref={strip}>
            {projects.map((p, i) => (
              <button
                key={p.id}
                title={p.title}
                aria-label={'Show ' + p.title}
                aria-pressed={index === i}
                onClick={() => select(i)}
              >
                <img src={screenshot(p)} alt="" />
              </button>
            ))}
          </div>
          <button className="icon-button" aria-label="Next project" onClick={() => step(1)}>
            <ArrowRight />
          </button>
        </div>
        <a href="#projects" className="browse">
          <Grid2x2 size={16} /> All work <ArrowDown size={16} />
        </a>
      </div>
    </section>
  );
}
