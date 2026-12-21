import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft, ArrowRight, ArrowDown, ArrowUpRight, LayoutGrid, RotateCcw, Grip, HardDrive, Mail,
} from 'lucide-react';
import { projects, screenshot } from './projects';
import { createProjectDialogHistory } from './projectDialogHistory';
import { diskStyle, numberLabel, nextTake, projectIndex } from './workbench';
import { GithubLink, Logo, name, role, useSwipe } from './Controls';
import { Intro, savedTake } from './Intro';
import { enableSmoothScroll } from './scroll';
import { About } from './About';
import { Gallery, ProjectIndex } from './Gallery';
import { useDiskDrag } from './useDiskDrag';
import { Message } from './Message';

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

function Shelf({
  index,
  select,
  insert,
  disabled,
  openIndex,
}: {
  index: number;
  select: (i: number) => void;
  insert: (i: number) => void;
  disabled: boolean;
  openIndex: () => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const drag = useDiskDrag(insert, disabled);
  useLayoutEffect(() => {
    const rack = row.current!;
    const disk = rack.querySelector<HTMLElement>('[aria-pressed=true]')!;
    if (rack.contains(document.activeElement)) disk.focus({ preventScroll: true });
    if (
      disk.offsetLeft + disk.offsetWidth > rack.scrollLeft + rack.clientWidth ||
      disk.offsetLeft < rack.scrollLeft
    )
      rack.scrollLeft = disk.offsetLeft - (rack.clientWidth - disk.offsetWidth) / 2;
  }, [index]);
  return (
    <div className="rack">
      <div className="rackhead">
        <button onClick={openIndex}>
          Project shelf <LayoutGrid size={16} aria-hidden />
        </button>
        <span className="drag-hint">
          <Grip size={16} aria-hidden /> Hold &amp; drag to drive
        </span>
        <a href="#about" className="hint">
          Scroll for About <ArrowDown size={16} aria-hidden />
        </a>
        <div>
          {numberLabel(index)} <span>/ {projects.length}</span>
        </div>
      </div>
      <div className="disks" ref={row} data-lenis-prevent-touch="">
        {projects.map((project, i) => (
          <button
            key={project.id}
            title={project.title}
            className="disk"
            style={diskStyle(project) as CSSProperties}
            aria-label={project.title}
            aria-pressed={i === index}
            onPointerDown={(event) => drag.grab(event, i)}
            onContextMenu={(event) => event.preventDefault()}
            onClick={(event) => {
              if (!event.detail || !drag.suppressClick.current) select(i);
            }}
          >
            <span>
              <i />
              <b>
                <em>{numberLabel(i)}</em>
                {project.id === 'stocks' ? 'Stock research' : project.title}
              </b>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [index, select] = useState(0);
  const [panel, setPanel] = useState<string | null>(null);
  const [dialogs] = useState(() => createProjectDialogHistory(window.history, setPanel));
  const [reduced, setReduced] = useState(motionPreference.matches);
  const [take, setTake] = useState<number | null>(() =>
    !reduced && !location.hash && savedTake() === null && window.scrollY <= 2 ? 0 : null,
  );
  const replay = useRef(savedTake() ?? 0);
  const finish = useCallback(() => {
    setTake(null);
    if (document.activeElement?.closest('#intro')) {
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>('.replay')?.focus({ preventScroll: true }),
      );
    }
  }, []);
  const playing = take !== null && !reduced && !panel;
  const project = projects[index];
  const move = useCallback(
    (direction: number) => select((i) => projectIndex(i, direction, projects.length)),
    [],
  );
  const swipe = useSwipe(move);
  const openIndex = () => dialogs.open('index');
  const open = () => dialogs.open(project.id);
  const galleryIndex = projects.findIndex((p) => p.id === panel);
  const navigation = useRef<ReturnType<typeof enableSmoothScroll> | null>(null);
  const pendingJump = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    const pointer = () => root.setAttribute('data-pointer', '');
    const keyboard = (event: KeyboardEvent) => {
      // Dismissing a pointer-opened dialog shouldn't draw a ring on its launcher.
      if (['Tab', 'Enter', ' ', 'ArrowLeft', 'ArrowRight'].includes(event.key))
        root.removeAttribute('data-pointer');
    };
    document.addEventListener('pointerdown', pointer, true);
    document.addEventListener('keydown', keyboard, true);
    return () => {
      document.removeEventListener('pointerdown', pointer, true);
      document.removeEventListener('keydown', keyboard, true);
      root.removeAttribute('data-pointer');
    };
  }, []);

  useLayoutEffect(() => {
    dialogs.sync();
    window.addEventListener('popstate', dialogs.sync);
    return () => window.removeEventListener('popstate', dialogs.sync);
  }, [dialogs]);

  useLayoutEffect(() => {
    const nav = enableSmoothScroll(reduced, !!panel);
    navigation.current = nav;
    if (!panel && pendingJump.current) {
      pendingJump.current = false;
      nav.go(false, true);
      document.querySelector<HTMLElement>('.view')?.focus({ preventScroll: true });
    }
    return nav.destroy;
  }, [reduced, panel]);
  useLayoutEffect(() => {
    if (location.hash === '#about') navigation.current?.go(true, true);
  }, []);
  useEffect(() => {
    const change = () => {
      setReduced(motionPreference.matches);
      finish();
    };
    motionPreference.addEventListener('change', change);
    return () => motionPreference.removeEventListener('change', change);
  }, [finish]);
  useEffect(() => {
    if (playing) replay.current = nextTake(take);
  }, [playing, take]);
  useEffect(() => {
    if (playing || panel) return;
    function key(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.shiftKey
      )
        return;
      if (event.key === 'Escape' && window.scrollY > 0) navigation.current?.go(false);
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      if (document.getElementById('curtain')!.getBoundingClientRect().bottom > 0 && !reduced) return;
      if (reduced && document.getElementById('about')!.getBoundingClientRect().top < innerHeight / 2) return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [playing, panel, reduced, move]);

  return (
    <>
      <main id="frame" inert={playing}>
        <section
          id="projects"
          className={'workbench' + (playing ? ' boot' : '')}
          tabIndex={-1}
          aria-label="Projects"
        >
          <div className="opening">
            <header>
              <a
                href="#projects"
                className="brand"
                aria-label={name + ', ' + role + ', home'}
                onClick={() => select(0)}
              >
                <Logo />
                <span>
                  {name}
                  <small>{role}</small>
                </span>
              </a>
              <nav>
                <button
                  className="replay"
                  aria-label="Replay 3D intro"
                  title="Replay 3D intro"
                  onClick={() => {
                    navigation.current?.go(false, true);
                    setTake(replay.current);
                  }}
                >
                  <RotateCcw aria-hidden />
                  Replay intro
                </button>
                <button className="index-link" onClick={openIndex}>
                  <LayoutGrid size={16} aria-hidden />
                  Projects <sup>{projects.length}</sup>
                </button>
                <a href="#about">About</a>
                <GithubLink />
              </nav>
            </header>
            <div className="work" {...swipe}>
              <div className="info">
                <div className="summaries" aria-live="polite" aria-atomic="true">
                  {projects.map((item, i) => {
                    const Title = i === index ? 'h1' : 'div';
                    return (
                      <div key={item.id} aria-hidden={i !== index} style={diskStyle(item) as CSSProperties}>
                        <div className="kind">
                          <i />
                          {item.kind}
                        </div>
                        <Title className="project-title">{item.title}</Title>
                        <p>{item.description}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="actions">
                  <button className="view" onClick={open}>
                    View project <ArrowUpRight size={18} aria-hidden />
                  </button>
                  <button className="arrow" aria-label="Previous project" onClick={() => move(-1)}>
                    <ArrowLeft size={22} aria-hidden />
                  </button>
                  <button className="arrow" aria-label="Next project" onClick={() => move(1)}>
                    <ArrowRight size={22} aria-hidden />
                  </button>
                </div>
              </div>
              <div className="assembly">
                <button className="machine" onClick={open} aria-label={'Enlarge ' + project.title}>
                  <img width="2160" height="1728" alt="" src="/machine.webp" fetchPriority="high" />
                  <span className="monitor">
                    <img key={project.id} src={screenshot(project)} alt={project.screens[0].alt} />
                    <span className="drive-prompt" aria-hidden>
                      <HardDrive />
                      <span>Drop into drive</span>
                      <span>Release to open</span>
                    </span>
                  </span>
                  <span className="drive" aria-hidden />
                </button>
                <button
                  className="mail-menu"
                  aria-haspopup="dialog"
                  onClick={() => dialogs.open('message')}
                >
                  <Mail size={16} aria-hidden /> Message
                </button>
                <a className="rover" href="#about" aria-label="About Krisna">
                  <img src="/rover.webp" alt="" />
                </a>
              </div>
            </div>
            <Shelf
              index={index}
              select={select}
              openIndex={openIndex}
              disabled={playing || !!panel}
              insert={(i) => {
                select(i);
                dialogs.open(projects[i].id);
              }}
            />
          </div>
          <div id="shade" />
        </section>
        <div id="runway" />
        <About open={dialogs.open} />
      </main>
      {playing && <Intro index={index} take={take} finish={finish} />}
      <Message open={panel === 'message'} close={dialogs.close} />
      {panel === 'index' && (
        <ProjectIndex
          index={index}
          close={dialogs.close}
          pick={(i) => {
            select(i);
            pendingJump.current = true;
            dialogs.close();
          }}
        />
      )}
      {galleryIndex >= 0 && (
        <Gallery key={panel} index={galleryIndex} close={dialogs.close} reduced={reduced} />
      )}
    </>
  );
}
