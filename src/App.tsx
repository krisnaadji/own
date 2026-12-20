import { lazy, Suspense, useCallback, useEffect, useRef, useState, Component, type ReactNode } from 'react';
import { enableSmoothScroll } from './scroll';
import 'lenis/dist/lenis.css';
import {
  ArrowUpRight,
  ArrowDown,
  Smartphone,
  Monitor,
  Maximize2,
  ArrowUp,
  ArrowLeft,
  ArrowRight,
  Github,
  Search,
  X,
  Pause,
  Play,
  Plus,
  Minus,
  RotateCcw,
  LockKeyhole,
  Rotate3D,
  List,
  LayoutGrid,
} from 'lucide-react';
import {
  projects,
  categories,
  technologies,
  filterProjects,
  repoUrl,
  screenshot,
  type Filter,
  type Project,
} from './projects';
import Showcase from './Showcase';
import { createProjectDialogHistory } from './projectDialogHistory';
import { shouldDismissBackdrop } from './dialogDismissal';
import { adjustZoom, projectIndex, MAX_ZOOM, MIN_ZOOM } from './sceneControls';
import { supportsWebGL } from './webgl';

const Robot = lazy(() => import('./Robot'));
const number = (n: number) => String(n).padStart(2, '0');

class SceneBoundary extends Component<
  { children: ReactNode; onUnavailable: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onUnavailable();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function ProjectDialog({
  project,
  onClose,
  trigger,
}: {
  project: Project;
  onClose: () => void;
  trigger: HTMLElement | null;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phone, setPhone] = useState(false);
  const [index, setIndex] = useState(0);
  const screen = project.screens[index];
  const count = project.screens.length;
  const step = useCallback(
    (direction: number) => setIndex((current) => projectIndex(current, direction, count)),
    [count],
  );
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const openedAt = useRef(Infinity);
  useEffect(() => {
    const element = dialog.current!;
    const previous = trigger ?? (document.activeElement as HTMLElement | null);
    const scroll = document.body.style.overflow;
    element.showModal();
    openedAt.current = performance.now();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = scroll;
      element.close();
      const focusTarget =
        previous?.isConnected && !previous.matches(':disabled')
          ? previous
          : document.querySelector<HTMLElement>('.project-name');
      if (focusTarget) {
        focusTarget.focus({ preventScroll: true });
        requestAnimationFrame(() => {
          if (focusTarget.isConnected && document.activeElement === document.body)
            focusTarget.focus({ preventScroll: true });
        });
      }
    };
  }, [trigger]);
  useEffect(() => {
    // Hiding a focused control at a breakpoint can return focus to the body.
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.stopPropagation();
      if (event.defaultPrevented || event.isComposing) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [step]);
  return (
    <dialog
      ref={dialog}
      className="project-dialog"
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (
          shouldDismissBackdrop(e.target === e.currentTarget, performance.now() - openedAt.current, e.detail)
        )
          onClose();
      }}
    >
      <div className="dialog-content">
        <div className="dialog-header">
          <div className="screen-tools">
            {project.phone && (
              <>
                <button
                  className="icon-button"
                  aria-label="Desktop view"
                  aria-pressed={!phone}
                  onClick={() => setPhone(false)}
                >
                  <Monitor />
                </button>
                <button
                  className="icon-button"
                  aria-label="Mobile view"
                  aria-pressed={phone}
                  onClick={() => setPhone(true)}
                >
                  <Smartphone />
                </button>
                <button
                  className="icon-button device-toggle"
                  aria-label={phone ? 'Desktop view' : 'Mobile view'}
                  onClick={() => setPhone(!phone)}
                >
                  {phone ? <Monitor /> : <Smartphone />}
                </button>
              </>
            )}
            <a
              className="icon-button"
              aria-label="Full size screenshot in a new tab"
              title="Full size screenshot"
              href={screenshot(project, phone, index)}
              target="_blank"
              rel="noreferrer"
            >
              <Maximize2 />
            </a>
            <details className="compact-details">
              <summary>Details</summary>
              <div>
                <p>{project.detail}</p>
                <p>{project.stack.join(' · ')}</p>
                <p>{screen.caption}</p>
              </div>
            </details>
          </div>
          <div className="gallery-nav" role="group" aria-label="Screenshots">
            <button className="icon-button" aria-label="Previous screenshot" onClick={() => step(-1)}>
              <ArrowLeft />
            </button>
            <span aria-live="polite" aria-atomic="true">
              {index + 1} / {count}
              <span className="sr-only">: {screen.caption}</span>
            </span>
            <button className="icon-button" aria-label="Next screenshot" onClick={() => step(1)}>
              <ArrowRight />
            </button>
          </div>
          <button className="dialog-close icon-button" aria-label="Close project" onClick={onClose}>
            <X size={21} />
          </button>
        </div>
        <figure className="dialog-preview">
          <div
            className="capture"
            style={{ backgroundColor: project.theme }}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              swipe.current = { x: event.clientX, y: event.clientY };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (!event.isPrimary || !swipe.current) return;
              const dx = event.clientX - swipe.current.x;
              const atEdge = (index === 0 && dx > 0) || (index === count - 1 && dx < 0);
              event.currentTarget.style.setProperty('--drag', (atEdge ? dx * 0.15 : dx) + 'px');
            }}
            onPointerUp={(event) => {
              if (!event.isPrimary || !swipe.current) return;
              const dx = event.clientX - swipe.current.x;
              const dy = event.clientY - swipe.current.y;
              if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
            }}
            onLostPointerCapture={(event) => {
              if (!event.isPrimary) return;
              swipe.current = null;
              event.currentTarget.style.removeProperty('--drag');
            }}
          >
            <div
              className="capture-track"
              style={{ transform: `translateX(calc(${-100 * index}% + var(--drag, 0px)))` }}
            >
              {project.screens.map((item, i) => (
                <div key={item.id} aria-hidden={i !== index}>
                  <img src={screenshot(project, phone, i)} alt={item.alt} draggable={false} />
                </div>
              ))}
            </div>
          </div>
          <figcaption>{screen.caption}</figcaption>
        </figure>
        <div className="dialog-body">
          <p className="category">{project.kind}</p>
          <h2 id="dialog-title">{project.title}</h2>
          <p className="dialog-description">{project.detail}</p>
          <p className="stack-list">{project.stack.join(' · ')}</p>
          <div className="dialog-actions">
            {project.live && (
              <a className="action-link primary" href={project.live} target="_blank" rel="noreferrer">
                {project.liveRequiresSignIn ? 'Sign in to visit' : 'Visit project'} <ArrowUpRight size={18} />
              </a>
            )}
            {!project.private && (
              <a
                className="action-link secondary"
                aria-label="View source on GitHub"
                href={repoUrl(project)}
                target="_blank"
                rel="noreferrer"
              >
                <Github size={17} />
                <span>Source</span>
              </a>
            )}
            {project.private && (
              <span className="private-note">
                <LockKeyhole size={14} /> Private source
              </span>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function App() {
  const [category, setCategory] = useState<Filter>('All projects');
  const [technology, setTechnology] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Project | null>(null);
  const [dialogHistory] = useState(() =>
    createProjectDialogHistory(window.history, (id) =>
      setSelected(projects.find((p) => p.id === id) ?? null),
    ),
  );
  const dialogTrigger = useRef<{ projectId: string; element: HTMLElement } | null>(null);
  const openProject = (project: Project, element: HTMLElement) => {
    dialogTrigger.current = { projectId: project.id, element };
    dialogHistory.open(project.id);
  };
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [zoom, setZoom] = useState(1);
  const [reset, setReset] = useState(0);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (reduced || selected) return;
    return enableSmoothScroll();
  }, [reduced, selected]);
  const [index, setIndex] = useState(0);
  const current = projects[index];
  const step = (direction: number) => setIndex((i) => projectIndex(i, direction, projects.length));
  const [grid, setGrid] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const [loadScene, setLoadScene] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (supportsWebGL()) setLoadScene(true);
        else setSceneFailed(true);
      },
      { rootMargin: '400px' },
    );
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);
  const changeZoom = (amount: number) => setZoom((current) => adjustZoom(current, amount));
  const searchInput = useRef<HTMLInputElement>(null);
  const sceneAvailability = (available: boolean) => {
    setSceneReady(available);
    if (!available) setSceneFailed(true);
  };
  const results = filterProjects(query, category, technology);
  const filtersActive = Boolean(query.trim() || technology || category !== 'All projects');
  const clearSearch = () => {
    setQuery('');
    searchInput.current?.focus();
  };
  const clearFilters = () => {
    setCategory('All projects');
    setTechnology('');
    clearSearch();
  };
  useEffect(() => {
    // A direct fragment link may resolve before React has mounted its target.
    const section = window.location.hash.slice(1);
    if (section === 'projects' || section === 'about') {
      document.getElementById(section)?.scrollIntoView({ behavior: 'instant' });
    }
  }, []);
  useEffect(() => {
    dialogHistory.sync();
    window.addEventListener('popstate', dialogHistory.sync);
    return () => window.removeEventListener('popstate', dialogHistory.sync);
  }, [dialogHistory]);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => {
      setPlaying(!mq.matches);
      setReduced(mq.matches);
    };
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, []);

  return (
    <>
      <a className="skip-link" href="#projects">
        Skip to projects
      </a>
      <main>
        <Showcase index={index} select={setIndex} step={step} open={openProject} />
        <section
          className="projects-section wrap"
          id="projects"
          tabIndex={-1}
          aria-labelledby="projects-title"
        >
          <div className="section-heading">
            <h2 id="projects-title">
              Projects<sup>{projects.length}</sup>
            </h2>
            <div className="view-switch">
              <button
                className="icon-button"
                aria-label="Project index"
                aria-pressed={!grid}
                onClick={() => setGrid(false)}
              >
                <List />
              </button>
              <button
                className="icon-button"
                aria-label="Project gallery"
                aria-pressed={grid}
                onClick={() => setGrid(true)}
              >
                <LayoutGrid />
              </button>
            </div>
          </div>
          <div className="collection-toolbar">
            <div className="filter-list" aria-label="Project categories">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={category === c ? 'active' : ''}
                  aria-pressed={category === c}
                >
                  {c}
                  {category === c && (
                    <span>
                      {c === 'All projects'
                        ? projects.length
                        : projects.filter((p) => p.category === c).length}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="collection-fields">
              <select
                className="technology-filter"
                data-lenis-prevent
                aria-label="Filter by technology"
                value={technology}
                onChange={(e) => setTechnology(e.target.value)}
              >
                <option value="">All technologies</option>
                {technologies.map((tech) => (
                  <option key={tech} value={tech}>
                    {tech}
                  </option>
                ))}
              </select>
              <div className="search-field">
                <Search size={16} />
                <input
                  ref={searchInput}
                  aria-label="Search projects"
                  placeholder="Find a project…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button aria-label="Clear search" onClick={clearSearch}>
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
          <p className={filtersActive ? 'result-count' : 'sr-only'} role="status">
            {results.length} {results.length === 1 ? 'project' : 'projects'} found
          </p>
          {results.length > 0 ? (
            <div className={grid ? 'project-grid' : 'project-index'}>
              {results.map((p) => (
                <button
                  key={p.id}
                  className="project-card"
                  onClick={(e) => openProject(p, e.currentTarget)}
                  aria-label={`Explore ${p.title}`}
                >
                  <div className="project-preview" style={{ backgroundColor: p.theme }}>
                    <img loading="lazy" className="wide" src={screenshot(p)} alt={p.screens[0].alt} />
                    {p.phone && grid && (
                      <img loading="lazy" className="phone" src={screenshot(p, true)} alt="" />
                    )}
                  </div>
                  <div className="project-card-info">
                    <span className="project-number">{number(projects.indexOf(p) + 1)}</span>
                    <div className="card-title-row">
                      <h3>{p.title}</h3>
                      <span>{p.kind}</span>
                    </div>
                    <p>{p.description}</p>
                    <div className="card-stack">
                      {p.stack.slice(0, 2).map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                      <ArrowUpRight size={16} />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search size={30} />
              <h3>No matching projects.</h3>
              <p>Try another word or adjust your filters.</p>
              <button className="action-link secondary" onClick={clearFilters}>
                Clear filters <ArrowRight size={16} />
              </button>
            </div>
          )}
        </section>
        <section className="about-section wrap" id="about" tabIndex={-1} aria-labelledby="about-title">
          <div className="about-copy">
            <h2 id="about-title">Krisna Adji Syahputra</h2>
            <p>Software Engineer</p>
            <p>
              I build software for everyday tasks and explore robotics through interactive simulations like
              Loop Lab.
            </p>
            <a
              className="action-link primary"
              href="https://github.com/krisnaadji"
              target="_blank"
              rel="noreferrer"
            >
              <Github size={19} />
              GitHub <ArrowUpRight size={18} />
            </a>
          </div>
          <div className="rover">
            <div className="stage" ref={stage}>
              {!sceneReady && (
                <img
                  className="poster"
                  loading="lazy"
                  src="/rover.webp"
                  alt="A white four-wheeled rover with a digital face and orange wheel hubs"
                />
              )}
              {loadScene && !sceneFailed && (
                <SceneBoundary onUnavailable={() => sceneAvailability(false)}>
                  <Suspense fallback={null}>
                    <Robot
                      index={index}
                      reduced={reduced}
                      playing={playing && !selected}
                      zoom={zoom}
                      reset={reset}
                      onZoom={changeZoom}
                      onSelect={(element) => openProject(current, element)}
                      onStep={step}
                      onAvailability={sceneAvailability}
                    />
                  </Suspense>
                </SceneBoundary>
              )}
            </div>
            <div className="deck">
              <div className="picker">
                <button className="icon-button" aria-label="Previous project" onClick={() => step(-1)}>
                  <ArrowLeft />
                </button>
                <button className="icon-button" aria-label="Next project" onClick={() => step(1)}>
                  <ArrowRight />
                </button>
                <div className="readout" aria-live="polite" aria-atomic="true">
                  <span className="serial">
                    {number(index + 1)} <span>/ {projects.length}</span>
                  </span>
                  <button className="rover-project" onClick={(e) => openProject(current, e.currentTarget)}>
                    <span key={index}>{current.title}</span>
                    <ArrowUpRight size={18} />
                  </button>
                </div>
              </div>
              {sceneReady && (
                <div className="scene-controls">
                  <span className="hint">
                    <Rotate3D size={19} />
                    Drag to rotate · Tap to open
                  </span>
                  <button
                    className="icon-button"
                    aria-label={playing ? 'Pause rover' : 'Animate rover'}
                    onClick={() => setPlaying(!playing)}
                  >
                    {playing ? <Pause /> : <Play />}
                  </button>
                  <button
                    className="icon-button"
                    aria-label="Zoom out"
                    disabled={zoom <= MIN_ZOOM}
                    onClick={() => changeZoom(-0.1)}
                  >
                    <Minus />
                  </button>
                  <button
                    className="icon-button"
                    aria-label="Zoom in"
                    disabled={zoom >= MAX_ZOOM}
                    onClick={() => changeZoom(0.1)}
                  >
                    <Plus />
                  </button>
                  <button
                    className="icon-button"
                    aria-label="Reset view"
                    onClick={() => {
                      setZoom(1);
                      setReset((r) => r + 1);
                    }}
                  >
                    <RotateCcw />
                  </button>
                </div>
              )}
              {loadScene && !sceneFailed && !sceneReady && (
                <span className="fallback" role="status">
                  Loading 3D rover…
                </span>
              )}
              {sceneFailed && (
                <a className="fallback" href="#projects">
                  3D unavailable. Browse the project index <ArrowDown size={16} />
                </a>
              )}
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer wrap">
        <span>© {new Date().getFullYear()} Krisna Adji Syahputra</span>
        <a href="#top">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
      {selected && (
        <ProjectDialog
          key={selected.id}
          project={selected}
          onClose={dialogHistory.close}
          trigger={dialogTrigger.current?.projectId === selected.id ? dialogTrigger.current.element : null}
        />
      )}
    </>
  );
}
