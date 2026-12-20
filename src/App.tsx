import { lazy, Suspense, useEffect, useRef, useState, Component, type ReactNode } from 'react';
import { ArrowUpRight, ArrowDown, ArrowRight, Github, Search, X, Pause, Play, Plus, Minus, RotateCcw, Box, MoveUpRight, LockKeyhole, Code2 } from 'lucide-react';
import { projects, categories, technologies, filterProjects, repoUrl, type Filter, type Project } from './projects';
import ProjectArt from './ProjectArt';
import { createProjectDialogHistory } from './projectDialogHistory';
import { shouldDismissBackdrop } from './dialogDismissal';
import { adjustZoom, categoryColors, MAX_ZOOM, MIN_ZOOM } from './sceneControls';
import { supportsWebGL } from './webgl';

const Universe=lazy(()=>import('./Universe'));
const webglAvailable=supportsWebGL();
const sceneCategories = [...new Set(projects.map(project=>project.category))].map(category => ({
  category, count: projects.filter(project => project.category === category).length,
}));
class SceneBoundary extends Component<{children:ReactNode;onUnavailable:()=>void},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onUnavailable();}
  render(){return this.state.failed?<div className="scene-fallback"><Box size={70}/><p>Explore the project collection below.</p><a href="#projects">View all projects</a></div>:this.props.children;}
}

function ProjectDialog({project,onClose,trigger}:{project:Project;onClose:()=>void;trigger:HTMLElement|null}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const openedAt=useRef(Infinity);
  useEffect(()=>{
    const element=dialog.current!;
    const previous=trigger??(document.activeElement as HTMLElement|null);
    const scroll=document.body.style.overflow;
    element.showModal();openedAt.current=performance.now();document.body.style.overflow='hidden';
    return()=>{
      document.body.style.overflow=scroll;
      element.close();
      const focusTarget=previous?.isConnected&&!previous.matches(':disabled')?previous:document.querySelector<HTMLElement>('.view-switch button[aria-pressed="true"]');
      if(focusTarget){
        focusTarget.focus({preventScroll:true});
        requestAnimationFrame(()=>{
          if(focusTarget.isConnected&&document.activeElement===document.body)focusTarget.focus({preventScroll:true});
        });
      }
    };
  },[trigger]);
  return <dialog ref={dialog} className="project-dialog" aria-labelledby="dialog-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(shouldDismissBackdrop(e.target===e.currentTarget,performance.now()-openedAt.current,e.detail))onClose();}}>
    <div className="dialog-content"><div className="dialog-header"><button className="dialog-close icon-button" aria-label="Close project" onClick={onClose}><X size={21}/></button></div>
      <div className={`dialog-art palette-${project.art}`}><ProjectArt type={project.art}/><span>Project illustration</span></div>
      <div className="dialog-body"><p className="eyebrow">{project.category}</p><h2 id="dialog-title">{project.title}</h2><p className="dialog-description">{project.detail}</p>
        <div className="stack-list">{project.stack.length?project.stack.map(tech=><span key={tech}>{tech}</span>):<span>README only · No application stack</span>}</div>
        <div className="dialog-actions">{project.live&&<a className="action-link primary" href={project.live} target="_blank" rel="noreferrer">{project.liveRequiresSignIn?'Open app · sign-in required':'Visit project'} <ArrowUpRight size={18}/></a>}{!project.private&&<a className="action-link secondary" href={project.source??repoUrl(project)} target="_blank" rel="noreferrer"><Github size={17}/>{project.source?'View portfolio source':'View source'}<ArrowUpRight size={16}/></a>}</div>
        {project.private&&<p className="private-note"><LockKeyhole size={13}/> Private source · GitHub access required.</p>}
        {!project.live&&<p className="private-note">No public live demo is linked for this project.</p>}
        <p className="repository-name">krisnaadji / {project.repo}</p>
      </div>
    </div>
  </dialog>;
}

export default function App(){
  const [category,setCategory]=useState<Filter>('All projects');
  const [technology,setTechnology]=useState('');
  const [query,setQuery]=useState('');
  const [selected,setSelected]=useState<Project|null>(null);
  const [dialogHistory]=useState(()=>createProjectDialogHistory(window.history,id=>setSelected(projects.find(p=>p.id===id)??null)));
  const dialogTrigger=useRef<{projectId:string;element:HTMLElement}|null>(null);
  const openProject=(project:Project,trigger?:HTMLElement)=>{
    const element=trigger??document.querySelector<HTMLElement>('[data-testid="universe-canvas"]')??sceneToggle.current;
    dialogTrigger.current=element?{projectId:project.id,element}:null;
    dialogHistory.open(project.id);
  };
  const [playing,setPlaying]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [zoom,setZoom]=useState(1);
  const [reset,setReset]=useState(0);
  const [mode,setMode]=useState<'3d'|'list'>(webglAvailable?'3d':'list');
  const [sceneFailed,setSceneFailed]=useState(!webglAvailable);
  const [sceneReady,setSceneReady]=useState(false);
  const changeZoom=(amount:number)=>setZoom(current=>adjustZoom(current,amount));
  const searchInput=useRef<HTMLInputElement>(null);
  const sceneToggle=useRef<HTMLButtonElement>(null);
  const indexToggle=useRef<HTMLButtonElement>(null);
  const sceneAvailability=(available:boolean)=>{
    setSceneReady(available);
    if(!available){setSceneFailed(true);setMode('list');requestAnimationFrame(()=>indexToggle.current?.focus({preventScroll:true}));}
  };
  const results=filterProjects(query,category,technology);
  const filtersActive=Boolean(query.trim()||technology||category!=='All projects');
  const clearSearch=()=>{setQuery('');searchInput.current?.focus();};
  const clearFilters=()=>{setCategory('All projects');setTechnology('');clearSearch();};
  useEffect(()=>{
    dialogHistory.sync();
    window.addEventListener('popstate',dialogHistory.sync);
    return()=>window.removeEventListener('popstate',dialogHistory.sync);
  },[dialogHistory]);
  useEffect(()=>{
    const mq=window.matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>setPlaying(!mq.matches);mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change);
  },[]);

  return <>
    <a className="skip-link" href="#projects">Skip to projects</a>
    <header className="site-header wrap"><a className="wordmark" href="#" aria-label="Krisna Adji home"><span className="monogram">k<span>.</span></span><span>krisna adji<span className="wordmark-sub">Developer & curious maker</span></span></a><nav aria-label="Main navigation"><a href="#projects">Projects <span>{projects.length.toString().padStart(2,'0')}</span></a><a href="#about">About</a><a href="https://github.com/krisnaadji" target="_blank" rel="noreferrer" className="github-nav">GitHub <ArrowUpRight size={15}/></a></nav></header>
    <main>
      <section className="hero wrap" aria-labelledby="hero-title">
        <div className="hero-copy"><p className="eyebrow hero-eyebrow"><span className="tiny-cross">✳</span> A collection of curiosity</p><h1 id="hero-title">Small ideas.<br/>Real-world<br/><span>possibilities.</span></h1><p className="hero-description">I’m Krisna. I build useful things, playful experiments,<br className="desktop-break"/> and everything in between. Welcome to my little universe.</p><a className="action-link primary hero-cta" href="#projects">Explore my work <ArrowDown size={18}/></a><div className="hero-footnote"><span className="status-dot"/> Always building. Always exploring.</div></div>
        <div className="universe-showcase">
          <div className="universe-panel" aria-label="Interactive project universe"><div className="universe-top"><span><span className="status-dot"/> All projects</span><div className="view-switch" aria-label="Universe view"><button ref={sceneToggle} disabled={sceneFailed} title={sceneFailed?'3D is unavailable on this device':undefined} className={mode==='3d'?'active':''} aria-pressed={mode==='3d'} onClick={()=>setMode('3d')}><Box size={13}/> 3D</button><button ref={indexToggle} className={mode==='list'?'active':''} aria-pressed={mode==='list'} onClick={()=>setMode('list')}>Index</button></div></div>
          {!sceneFailed&&<div hidden={mode!=='3d'}>
            <SceneBoundary onUnavailable={()=>sceneAvailability(false)}>
              <Suspense fallback={<div className="scene-fallback"><div className="fallback-globe">K.</div><p>Assembling the universe…</p></div>}>
                <Universe active={mode==='3d'} playing={playing&&!selected} zoom={zoom} reset={reset} onZoom={changeZoom} onSelect={openProject} onAvailability={sceneAvailability}/>
              </Suspense>
            </SceneBoundary>
            {sceneReady&&<span className="coordinate">KA—{String(projects.length).padStart(3,'0')} / EXPLORATIONS</span>}
            <div className="universe-bottom"><span>{sceneReady?'Drag to orbit · Select a cube':'Use Index to explore all projects'}</span>
              <div className="scene-controls">
                <button className="icon-button" disabled={!sceneReady} aria-label={playing?'Pause rotation':'Resume rotation'} onClick={()=>setPlaying(!playing)}>{playing?<Pause size={15}/>:<Play size={15}/>}</button><span className="control-divider"/>
                <button className="icon-button" aria-label="Zoom out" disabled={!sceneReady||zoom<=MIN_ZOOM} onClick={()=>changeZoom(-.1)}><Minus size={16}/></button>
                <button className="icon-button" aria-label="Zoom in" disabled={!sceneReady||zoom>=MAX_ZOOM} onClick={()=>changeZoom(.1)}><Plus size={16}/></button>
                <button className="icon-button" disabled={!sceneReady} aria-label="Reset view" onClick={()=>{setZoom(1);setReset(r=>r+1);}}><RotateCcw size={14}/></button>
              </div>
            </div>
          </div>}
          {mode==='list'&&<div className="universe-index">{sceneFailed&&<p role="status">3D is unavailable. All projects are available in the Index.</p>}<p>{projects.length} ideas. Pick a starting point.</p>{projects.map((p,i)=><button key={p.id} onClick={e=>openProject(p,e.currentTarget)}><span>{String(i+1).padStart(2,'0')}</span>{p.title}<ArrowUpRight size={14}/></button>)}</div>}
          </div>
          {mode==='3d'&&sceneReady&&<ul className="scene-legend" role="list" aria-label="Project categories">
            {sceneCategories.map(({category,count})=><li key={category}><span className="label-dot" style={{background:`var(${categoryColors[category]})`}}/> {category} <span>{String(count).padStart(2,'0')}</span></li>)}
          </ul>}
        </div>
      </section>
      <div className="collection-strip"><div className="wrap"><span>Built with intention. Driven by curiosity.</span><div><Code2 size={16}/><span>Web apps</span><span className="strip-separator">/</span><span>Games</span><span className="strip-separator">/</span><span>Experiments</span></div><a href="#projects">Find your next rabbit hole <ArrowDown size={14}/></a></div></div>
      <section className="projects-section wrap" id="projects" aria-labelledby="projects-title"><div className="section-heading"><div><p className="eyebrow">The collection / 01</p><h2 id="projects-title">Things I’ve put into the world<span className="accent-period">.</span></h2></div><span className="project-total">{projects.length} projects & counting <MoveUpRight size={17}/></span></div>
        <div className="collection-toolbar">
          <div className="filter-list" aria-label="Project categories">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?'active':''} aria-pressed={category===c}>{c}{category===c&&<span>{c==='All projects'?projects.length:projects.filter(p=>p.category===c).length}</span>}</button>)}</div>
          <div className="collection-fields">
            <select className="technology-filter" aria-label="Filter by technology" value={technology} onChange={e=>setTechnology(e.target.value)}><option value="">All technologies</option>{technologies.map(tech=><option key={tech} value={tech}>{tech}</option>)}</select>
            <div className="search-field"><Search size={16}/><input ref={searchInput} aria-label="Search projects" placeholder="Find a project…" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button aria-label="Clear search" onClick={clearSearch}><X size={14}/></button>}</div>
          </div>
        </div>
        <p className={filtersActive?'result-count':'sr-only'} role="status">{results.length} {results.length===1?'project':'projects'} found</p>
        {results.length>0?<div className="project-grid">{results.map(p=><button key={p.id} className="project-card" onClick={e=>openProject(p,e.currentTarget)} aria-label={`Explore ${p.title}`}><div className={`project-preview palette-${p.art}`}><ProjectArt type={p.art}/><span className="preview-category">{p.category}</span><span className="preview-open"><ArrowUpRight size={20}/></span></div><div className="project-card-info"><div className="card-title-row"><h3>{p.title}</h3><span className="project-number">{String(projects.indexOf(p)+1).padStart(2,'0')}</span></div><p>{p.description}</p><div className="card-stack">{p.stack.length?p.stack.slice(0,2).map(t=><span key={t}>{t}</span>):<span>{p.status}</span>}<ArrowUpRight size={16}/></div></div></button>)}</div>:<div className="empty-state"><Search size={30}/><h3>No projects in this orbit.</h3><p>Try another word or adjust your filters.</p><button className="action-link secondary" onClick={clearFilters}>Clear filters <ArrowRight size={16}/></button></div>}
      </section>
      <section className="about-section wrap" id="about" aria-labelledby="about-title"><div className="about-stamp" aria-hidden="true"><span>K.</span><svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="77"/></svg></div><div><p className="eyebrow">A little about the maker / 02</p><h2 id="about-title">Curiosity is the<br/>common thread.</h2></div><div className="about-copy"><p>From making everyday tasks a little easier to seeing what happens when an idea becomes a game, I like turning “what if” into something you can actually use.</p><p>This is a living collection of my work — polished products, works in progress, and the small experiments that started it all.</p><a href="https://github.com/krisnaadji" target="_blank" rel="noreferrer">Follow along on GitHub <ArrowUpRight size={16}/></a></div></section>
      <section className="closing-section wrap"><p className="eyebrow">There’s always another idea.</p><h2>See what’s <span>next.</span></h2><a className="action-link primary" href="https://github.com/krisnaadji" target="_blank" rel="noreferrer">Inside my GitHub <ArrowUpRight size={18}/></a></section>
    </main>
    <footer className="site-footer wrap"><span>© {new Date().getFullYear()} Krisna Adji Syahputra</span><span>Made of code & a little curiosity.</span><a href="#">Back to top <ArrowUpRight size={14}/></a></footer>
    {selected&&<ProjectDialog project={selected} onClose={dialogHistory.close} trigger={dialogTrigger.current?.projectId===selected.id?dialogTrigger.current.element:null}/>}
  </>;
}
