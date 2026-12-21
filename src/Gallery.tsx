import { useLayoutEffect, useState, useRef, type CSSProperties, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize,
  Minimize,
  Monitor,
  Smartphone,
  X,
} from 'lucide-react';
import { projects, repoUrl, screenshot } from './projects';
import { diskStyle, numberLabel, projectIndex } from './workbench';
import { shouldDismissBackdrop } from './dialogDismissal';
import { useSwipe } from './Controls';
import './gallery.css';

type PanelProps = { index: number; close: () => void };

function useModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opened = useRef(0);
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    element.querySelector<HTMLButtonElement>('.close')!.focus({ preventScroll: true });
    opened.current = performance.now();
    return () => element.close();
  }, []);
  return { dialog, opened };
}

function Close({ close }: { close: () => void }) {
  return (
    <button className="close" onClick={close} aria-label="Close">
      <X size={22} aria-hidden />
    </button>
  );
}

export function WorkbenchDialog({ className, title, label, close, children }: {
  className: string;
  title: string;
  label: string;
  close: () => void;
  children: ReactNode;
}) {
  const { dialog, opened } = useModal();
  return (
    <dialog
      ref={dialog}
      className={className}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (
          shouldDismissBackdrop(
            event.target === event.currentTarget,
            performance.now() - opened.current,
            event.detail,
          )
        )
          close();
      }}
    >
      <header>
        <h2>{title}</h2>
        <Close close={close} />
      </header>
      {children}
    </dialog>
  );
}

export function ProjectIndex({ index, pick, close }: PanelProps & { pick: (index: number) => void }) {
  return (
    <WorkbenchDialog className="index" title="Projects" label="Project index" close={close}>
      <div className="jump">
        {projects.map((project, i) => (
          <button key={project.id} aria-current={i === index} onClick={() => pick(i)}>
            <img src={screenshot(project)} alt="" />
            <b>{project.title}</b>
          </button>
        ))}
      </div>
    </WorkbenchDialog>
  );
}

function fly(dialog: HTMLDialogElement, reverse: boolean) {
  const image = dialog.querySelector('.display img')!;
  const origin = document.getElementById('projects')!.inert
    ? document.querySelector('.diagram')!
    : document.querySelector('.machine .monitor')!;
  const from = origin.getBoundingClientRect(),
    to = image.getBoundingClientRect();
  if (!to.width || !from.width || from.top < 0 || from.bottom > innerHeight) return;
  const x = from.x + from.width / 2 - to.x - to.width / 2,
    y = from.y + from.height / 2 - to.y - to.height / 2;
  const start =
    'translate(' +
    x +
    'px,' +
    y +
    'px) scale(' +
    Math.min(1, from.width / to.width, from.height / to.height) +
    ')';
  return image.animate(
    [
      { transform: start, opacity: 0.5 },
      { transform: 'none', opacity: 1 },
    ],
    {
      duration: reverse ? 240 : 380,
      easing: reverse ? 'cubic-bezier(.77,0,.175,1)' : 'cubic-bezier(.32,.72,0,1)',
      direction: reverse ? 'reverse' : 'normal',
    },
  );
}

export function Gallery({ index, close, reduced }: PanelProps & { reduced: boolean }) {
  const { dialog } = useModal();
  const project = projects[index];
  const [phone, setPhone] = useState(() => !!project.phone && window.innerWidth <= 700);
  const [slide, setSlide] = useState(0);
  const [full, setFull] = useState(false);
  const exit = useRef<Animation | null>(null);
  const count = project.screens.length;
  const shot = project.screens[slide];
  const move = (by: number) => setSlide((i) => projectIndex(i, by, count));
  const swipe = useSwipe(move);
  const toggle = () => setFull((value) => !value);
  const zoomLabel = full ? 'Restore gallery' : 'Expand screenshot';
  const url = project.live ?? (!project.private ? repoUrl(project) : null);
  const label = project.live
    ? project.liveRequiresSignIn
      ? 'Visit site (sign-in)'
      : 'Visit site'
    : 'GitHub';

  useLayoutEffect(() => {
    const el = dialog.current!;
    const fade = reduced
      ? null
      : el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
    const enter = reduced ? null : fly(el, false);
    return () => {
      fade?.cancel();
      enter?.cancel();
      exit.current?.cancel();
      exit.current = null;
    };
  }, [reduced]);

  function dismiss() {
    if (exit.current) return;
    if (reduced) {
      close();
      return;
    }
    const el = dialog.current!;
    fly(el, true);
    exit.current = el.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 240,
      easing: 'ease-out',
      fill: 'forwards',
    });
    exit.current.onfinish = close;
  }

  return (
    <dialog
      ref={dialog}
      className={'gallery' + (phone ? ' phone' : '') + (full ? ' full' : '')}
      aria-label={project.title + ' project gallery'}
      onCancel={(e) => {
        e.preventDefault();
        if (full) setFull(false);
        else dismiss();
      }}
      onKeyDown={(e) => {
        if (
          e.defaultPrevented ||
          e.nativeEvent.isComposing ||
          e.ctrlKey ||
          e.altKey ||
          e.metaKey ||
          e.shiftKey
        )
          return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          move(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <aside>
        <div className="identifier">
          <span className="mini" style={diskStyle(project) as CSSProperties} /> Project {numberLabel(index)}{' '}
          <span>/ {projects.length}</span>
        </div>
        <h2 style={{ '--title': project.id === 'stocks' ? '2.44vw' : '3.25vw' } as CSSProperties}>
          {project.title}
        </h2>
        <p>{project.description}</p>
        <div className="tech">{project.stack.join(' · ')}</div>
        <div className="jumpShots">
          {project.screens.map((s, i) => (
            <button key={s.id} onClick={() => setSlide(i)} aria-pressed={slide === i}>
              <img src={screenshot(project, false, i)} alt="" />
              {s.caption}
            </button>
          ))}
        </div>
        {url && (
          <a className="visit" href={url} target="_blank" rel="noopener noreferrer">
            {label} <ArrowUpRight size={17} aria-hidden />
          </a>
        )}
      </aside>
      <div className="tools">
        {project.phone && (
          <div className="devices">
            <button onClick={() => setPhone(false)} aria-pressed={!phone}>
              <Monitor size={16} aria-hidden />
              Desktop
            </button>
            <button onClick={() => setPhone(true)} aria-pressed={phone}>
              <Smartphone size={16} aria-hidden />
              Phone
            </button>
          </div>
        )}
        <button
          className="zoom"
          aria-label={zoomLabel}
          title={zoomLabel}
          aria-pressed={full}
          onClick={toggle}
        >
          {full ? <Minimize size={20} aria-hidden /> : <Maximize size={20} aria-hidden />}
        </button>
        <Close close={dismiss} />
      </div>
      <button className="display" aria-label={zoomLabel} aria-describedby="capture" onClick={toggle} {...swipe}>
        <img id="capture" src={screenshot(project, phone, slide)} alt={shot.alt} draggable="false" />
      </button>
      <div className="transport">
        <button aria-label="Previous screenshot" onClick={() => move(-1)}>
          <ArrowLeft size={22} aria-hidden />
        </button>
        <div aria-live="polite" aria-atomic="true">
          <strong>
            {slide + 1} / {count}
          </strong>
          <span>{shot.caption}</span>
        </div>
        <button aria-label="Next screenshot" onClick={() => move(1)}>
          <ArrowRight size={22} aria-hidden />
        </button>
      </div>
    </dialog>
  );
}
