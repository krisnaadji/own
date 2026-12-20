import { useEffect, useId, useRef, useState } from 'react';
import * as THREE from 'three';
import { projects, type Project } from './projects';
import { pickProjectObject } from './scenePicking';
import { cancelsSelection, categoryColors, dampingFactor, nearestYaw, orbitDelta, traversalStep } from './sceneControls';
import { createRenderLoop } from './renderLoop';

type Props = { active: boolean; onSelect: (p: Project) => void; onAvailability: (available: boolean) => void; onZoom: (amount: number) => void; playing: boolean; zoom: number; reset: number };
const HOME_PITCH = .16;
const HOME_YAW = -.3;

export default function Universe({ onSelect, onAvailability, onZoom, active, playing, zoom, reset }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const wake = useRef<() => void>(()=>{});
  const state = useRef({ onSelect, onAvailability, onZoom, active, playing, zoom, reset });
  state.current = { onSelect, onAvailability, onZoom, active, playing, zoom, reset };
  const instructionsId = useId();
  const [failed, setFailed] = useState(false);
  const [hint, setHint] = useState<{project: Project; keyboard: boolean} | null>(null);

  useEffect(() => {
    const container = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference:'low-power' }); }
    catch { setFailed(true); onAvailability(false); return; }
    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute('role','application');
    canvas.setAttribute('aria-label','3D project universe');
    canvas.setAttribute('aria-describedby',instructionsId);
    canvas.setAttribute('data-testid','universe-canvas');
    container.prepend(canvas);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, .3, 10.8);
    const world = new THREE.Group();
    world.rotation.set(HOME_PITCH, HOME_YAW, -.18);
    scene.add(world);
    const colors = getComputedStyle(container);
    const mint = colors.getPropertyValue('--accent').trim();
    const lilac = colors.getPropertyValue('--lilac').trim();
    const white = colors.getPropertyValue('--text').trim();
    scene.add(new THREE.AmbientLight(white, .8));
    const light = new THREE.DirectionalLight(white, 2.6);
    light.position.set(3, 6, 5); scene.add(light);
    const backlight = new THREE.PointLight(lilac, 8);
    backlight.position.set(-3, 1, 3); scene.add(backlight);

    const globe = new THREE.Mesh(new THREE.IcosahedronGeometry(1.34, 2), new THREE.MeshStandardMaterial({ color:mint, roughness:.58, metalness:.12, flatShading:true }));
    world.add(globe);
    const grid = new THREE.Mesh(new THREE.IcosahedronGeometry(1.354, 2),new THREE.MeshBasicMaterial({ color: colors.getPropertyValue('--wire').trim(), wireframe:true, transparent:true, opacity:.14 }));
    world.add(grid);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.92, .09, 12, 96),new THREE.MeshStandardMaterial({ color:lilac, roughness:.7, metalness:.1 }));
    halo.rotation.set(1.12, .1, .4); world.add(halo);
    const lineMaterial = new THREE.LineBasicMaterial({color:white, transparent:true, opacity:.12});
    for (const radius of [2.6, 3.3]) {
      const points = new THREE.EllipseCurve(0,0,radius,radius,0,Math.PI*2,false,0).getPoints(128);
      const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points),lineMaterial);
      ring.rotation.set(1.1, .25, .2); world.add(ring);
    }
    const nodes = projects.map((project, i) => {
      const angle = i / projects.length * Math.PI * 2;
      const radius = i%2===0 ? 2.7 : 3.35;
      const color = colors.getPropertyValue(categoryColors[project.category]).trim();
      const node = new THREE.Mesh(new THREE.BoxGeometry(.28,.28,.28),new THREE.MeshStandardMaterial({color,roughness:.32,metalness:.15}));
      node.position.set(Math.cos(angle)*radius, Math.sin(angle)*radius*.7, Math.sin(angle*2)*1.1);
      node.rotation.set(i*.4, i*.3, .3);
      node.userData.project = project;
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(node.geometry),new THREE.LineBasicMaterial({color:white,transparent:true,opacity:.5}));
      node.add(edges); world.add(node);
      return node;
    });
    const outline = new THREE.LineSegments(new THREE.EdgesGeometry(nodes[0].geometry), new THREE.LineBasicMaterial({color:white,depthTest:false,depthWrite:false,transparent:true}));
    outline.scale.setScalar(1.24);
    outline.renderOrder = 10;
    outline.visible = false;
    world.add(outline);
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const surfaces = [globe,halo,...nodes];
    const zoomScale = new THREE.Vector3();
    let drag: {id: number; x: number; y: number; moved: boolean; selectionCanceled: boolean} | undefined;
    let hover: {x: number; y: number} | undefined;
    let hovered: THREE.Object3D | undefined;
    let keyboard = false, focusIndex = 0;
    let indicated: THREE.Object3D | undefined, indicatedByKeyboard = false;
    let targetX=HOME_PITCH, targetY=HOME_YAW, seenReset=state.current.reset;
    const hit = (x:number,y:number) => {
      const rect=canvas.getBoundingClientRect();
      if (x<rect.left||x>=rect.right||y<rect.top||y>=rect.bottom) return;
      mouse.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);
      raycaster.setFromCamera(mouse,camera);
      return pickProjectObject(raycaster,surfaces);
    };
    const hintForInput=()=>{
      const byKeyboard=keyboard||(!hover&&document.activeElement===canvas);
      const node=byKeyboard?nodes[focusIndex]:hovered;
      if(node===indicated&&byKeyboard===indicatedByKeyboard)return;
      indicated=node;indicatedByKeyboard=byKeyboard;
      nodes.forEach(cube=>{
        cube.material.emissive.copy(cube.material.color);
        cube.material.emissiveIntensity=cube===node ? .5 : 0;
      });
      setHint(node?{project:node.userData.project,keyboard:byKeyboard}:null);
      wake.current();
    };
    const refreshHover=()=>{
      hovered=hover&&!drag&&!keyboard?hit(hover.x,hover.y):undefined;
      canvas.style.cursor=drag?.moved?'grabbing':hovered?'pointer':'grab';
      hintForInput();
    };
    const updateDrag=(event:PointerEvent)=>{
      if(!drag||drag.id!==event.pointerId)return;
      const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
      drag.selectionCanceled=cancelsSelection(dx,dy,drag.selectionCanceled);
      const delta=orbitDelta(dx,dy,drag.moved);
      if(!delta)return;
      drag.moved=true;
      drag.x=event.clientX;drag.y=event.clientY;
      targetY+=delta.yaw;
      targetX=Math.max(-.75,Math.min(.75,targetX+delta.pitch));
    };
    const down=(event:PointerEvent)=>{
      if(event.button!==0||drag)return;
      event.preventDefault();
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false,selectionCanceled:false};
      keyboard=false;hover=undefined;refreshHover();
      canvas.setPointerCapture(event.pointerId);
      wake.current();
    };
    const move=(event:PointerEvent)=>{
      if(drag&&drag.id!==event.pointerId)return;
      updateDrag(event);
      keyboard=false;
      hover={x:event.clientX,y:event.clientY};refreshHover();
      wake.current();
    };
    const finishDrag=(position?:{x:number;y:number})=>{
      drag=undefined;hover=position;refreshHover();
      wake.current();
    };
    const up=(event:PointerEvent)=>{
      if(!drag||drag.id!==event.pointerId)return;
      updateDrag(event);
      const node=!drag.selectionCanceled?hit(event.clientX,event.clientY):undefined;
      finishDrag({x:event.clientX,y:event.clientY});
      if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
      if(node){
        focusIndex=nodes.findIndex(candidate=>candidate===node);
        canvas.focus({preventScroll:true});
        state.current.onSelect(node.userData.project);
      }
    };
    const cancel=(event:PointerEvent)=>{
      if(drag?.id!==event.pointerId)return;
      finishDrag();
    };
    const leave=()=>{hover=undefined;refreshHover();};
    const focus=()=>{hover=undefined;refreshHover();};
    const blur=()=>{keyboard=false;hover=undefined;refreshHover();};
    const key=(event:KeyboardEvent)=>{
      if(event.altKey||event.ctrlKey||event.metaKey)return;
      const step=traversalStep(event.key);
      if(!step&&event.key!=='Enter'&&event.key!==' ')return;
      event.preventDefault();
      keyboard=true;
      if(step)focusIndex=(focusIndex+step+nodes.length)%nodes.length;
      refreshHover();
      if(!step&&!event.repeat)state.current.onSelect(nodes[focusIndex].userData.project);
    };
    const wheel=(event:WheelEvent)=>{
      if(event.ctrlKey||event.metaKey)return;
      event.preventDefault();
      const unit=event.deltaMode===WheelEvent.DOM_DELTA_LINE?16:
        event.deltaMode===WheelEvent.DOM_DELTA_PAGE?canvas.clientHeight:1;
      state.current.onZoom(-event.deltaY*unit*.001);
    };
    const lost=(event:Event)=>{event.preventDefault();loop.dispose();canvas.tabIndex=-1;setHint(null);setFailed(true);canvas.remove();state.current.onAvailability(false);};
    canvas.addEventListener('pointerdown',down); canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',cancel);
    canvas.addEventListener('lostpointercapture',cancel); canvas.addEventListener('pointerleave',leave);
    canvas.addEventListener('focus',focus); canvas.addEventListener('blur',blur); canvas.addEventListener('keydown',key);
    canvas.addEventListener('wheel',wheel,{passive:false});
    canvas.addEventListener('webglcontextlost',lost);
    const compactViewport = window.matchMedia('(max-width: 1100px)');
    const resize=new ResizeObserver(()=>{
      const {width,height}=container.getBoundingClientRect();
      if(!width||!height)return;
      renderer.setSize(width,height); camera.aspect=width/height;
      const halfView = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.min(camera.aspect, 1));
      const orbitRadiusAtMaxZoom = 4.8;
      camera.position.z = compactViewport.matches ? Math.max(10.8, orbitRadiusAtMaxZoom / Math.sin(halfView)) : 10.8;
      camera.updateProjectionMatrix();
      wake.current();
    }); resize.observe(container);
    let visible=true;
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake.current();}); observer.observe(container);
    let previousTime:number|undefined;
    const loop=createRenderLoop(time=>{
      if(!state.current.active||!visible||document.hidden){previousTime=undefined;return false;}
      const delta=previousTime===undefined?1/60:(time-previousTime)/1000;
      previousTime=time;
      const blend=dampingFactor(delta);
      if(seenReset!==state.current.reset){
        targetX=HOME_PITCH;targetY=nearestYaw(world.rotation.y,HOME_YAW);seenReset=state.current.reset;
      }
      const spinning=state.current.playing&&!drag&&!keyboard;
      if(spinning){
        const spin=Math.min(delta,.05);
        targetY+=spin*.09;
        globe.rotation.y+=spin*.04;grid.rotation.y=globe.rotation.y;nodes.forEach(n=>{n.rotation.y+=spin*.13;});
      }
      world.rotation.x+=(targetX-world.rotation.x)*blend;
      world.rotation.y+=(targetY-world.rotation.y)*blend;
      world.scale.lerp(zoomScale.setScalar(state.current.zoom),blend);
      const moving=Math.abs(targetX-world.rotation.x)>1e-4||Math.abs(targetY-world.rotation.y)>1e-4||Math.abs(state.current.zoom-world.scale.x)>1e-4;
      if(!moving){world.rotation.x=targetX;world.rotation.y=targetY;world.scale.setScalar(state.current.zoom);}
      outline.visible=Boolean(indicated);
      if(indicated){outline.position.copy(indicated.position);outline.rotation.copy(indicated.rotation);}
      renderer.render(scene,camera);
      if(hover&&!drag&&!keyboard)refreshHover();
      if(!spinning&&!moving)previousTime=undefined;
      return spinning||moving;
    });
    wake.current=()=>{previousTime=undefined;loop.invalidate();};
    const visibility=()=>wake.current();
    document.addEventListener('visibilitychange',visibility);
    state.current.onAvailability(true);
    loop.invalidate();
    return()=>{
      wake.current=()=>{};
      loop.dispose(); resize.disconnect();observer.disconnect();
      document.removeEventListener('visibilitychange',visibility);
      canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('webglcontextlost',lost);
      canvas.removeEventListener('lostpointercapture',cancel);canvas.removeEventListener('pointerleave',leave);
      canvas.removeEventListener('focus',focus);canvas.removeEventListener('blur',blur);canvas.removeEventListener('keydown',key);canvas.removeEventListener('wheel',wheel);
      scene.traverse(object=>{if(object instanceof THREE.Mesh||object instanceof THREE.Line){object.geometry.dispose();const mats=Array.isArray(object.material)?object.material:[object.material];mats.forEach(m=>m.dispose());}});
      renderer.dispose();canvas.remove();
    };
  },[]);

  useEffect(()=>wake.current(),[active,playing,zoom,reset]);

  return <div className="universe-render" ref={host}>
    <p id={instructionsId} className="sr-only">Use the arrow keys to move between repositories and Enter or Space to open details.</p>
    <div className="sr-only" role="status">{hint?.keyboard&&hint.project.repo}</div>
    {hint&&<div className="scene-node-name" aria-hidden="true"><strong>{hint.project.title}</strong><span>{hint.project.repo}</span></div>}
    {failed&&<div className="scene-fallback"><div className="fallback-globe">K.</div><p>3D isn’t available on this device.</p><a href="#projects">Explore all projects below <span aria-hidden="true">↗</span></a></div>}
  </div>;
}
