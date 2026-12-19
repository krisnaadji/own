import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { projects, type Project } from './projects';
import { pickProjectObject } from './scenePicking';

type Props = { onSelect: (p: Project) => void; onAvailability: (available: boolean) => void; playing: boolean; zoom: number; reset: number };

export default function Universe({ onSelect, onAvailability, playing, zoom, reset }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const state = useRef({ onSelect, playing, zoom, reset });
  state.current = { onSelect, playing, zoom, reset };
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference:'low-power' }); }
    catch { setFailed(true); onAvailability(false); return; }
    const canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden','true');
    canvas.setAttribute('data-testid','universe-canvas');
    container.prepend(canvas);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, .3, 10.8);
    const world = new THREE.Group();
    world.rotation.set(.16, -.3, -.18);
    scene.add(world);
    const colors = getComputedStyle(container);
    const mint = colors.getPropertyValue('--accent').trim();
    const lilac = colors.getPropertyValue('--lilac').trim();
    const peach = colors.getPropertyValue('--peach').trim();
    const white = colors.getPropertyValue('--text').trim();
    scene.add(new THREE.AmbientLight(white, 2.1));
    const light = new THREE.DirectionalLight(white, 4);
    light.position.set(3, 6, 5); scene.add(light);
    const backlight = new THREE.PointLight(lilac, 35);
    backlight.position.set(-3, 1, 3); scene.add(backlight);

    const globe = new THREE.Mesh(new THREE.IcosahedronGeometry(1.34, 2), new THREE.MeshStandardMaterial({ color:mint, roughness:.58, metalness:.12, flatShading:true }));
    world.add(globe);
    const grid = new THREE.Mesh(new THREE.IcosahedronGeometry(1.354, 2),new THREE.MeshBasicMaterial({ color: colors.getPropertyValue('--wire').trim(), wireframe:true, transparent:true, opacity:.28 }));
    world.add(grid);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.92, .12, 16, 128),new THREE.MeshStandardMaterial({ color:lilac, roughness:.48, metalness:.2 }));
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
      const node = new THREE.Mesh(new THREE.BoxGeometry(.28,.28,.28),new THREE.MeshStandardMaterial({color:[lilac,mint,peach][i%3],roughness:.32,metalness:.15}));
      node.position.set(Math.cos(angle)*radius, Math.sin(angle)*radius*.7, Math.sin(angle*2)*1.1);
      node.rotation.set(i*.4, i*.3, .3);
      node.userData.project = project;
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(node.geometry),new THREE.LineBasicMaterial({color:white,transparent:true,opacity:.5}));
      node.add(edges); world.add(node);
      return node;
    });
    const raycaster = new THREE.Raycaster();
    raycaster.params.Line.threshold=.2;
    const mouse = new THREE.Vector2();
    let dragging=false, moved=false, lastX=0, lastY=0, startX=0, startY=0;
    let targetX=.16, targetY=-.3, seenReset=state.current.reset;
    const hit = (event:PointerEvent) => {
      const rect=canvas.getBoundingClientRect();
      mouse.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
      raycaster.setFromCamera(mouse,camera);
      return pickProjectObject(raycaster,[globe,halo,...nodes]);
    };
    const down=(event:PointerEvent)=>{
      if (event.button!==0) return;
      dragging=true; moved=false; startX=lastX=event.clientX; startY=lastY=event.clientY;
      canvas.setPointerCapture(event.pointerId);
    };
    const move=(event:PointerEvent)=>{
      if(dragging) {
        if(Math.hypot(event.clientX-startX,event.clientY-startY)>5) moved=true;
        targetY+=(event.clientX-lastX)*.008; targetX+=(event.clientY-lastY)*.004;
        targetX=Math.max(-.75,Math.min(.75,targetX)); lastX=event.clientX; lastY=event.clientY;
      }
      canvas.style.cursor=dragging?'grabbing':hit(event)?'pointer':'grab';
    };
    const up=(event:PointerEvent)=>{
      if(dragging&&!moved) { const object=hit(event); if(object) state.current.onSelect(object.userData.project); }
      dragging=false; if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
    };
    const cancel=()=>{dragging=false;};
    const lost=(event:Event)=>{
      event.preventDefault();
      renderer.setAnimationLoop(null);
      // Chromium may paint a lost canvas white, obscuring the fallback.
      canvas.remove();
      setFailed(true);
      onAvailability(false);
    };
    canvas.addEventListener('pointerdown',down); canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',cancel);
    canvas.addEventListener('webglcontextlost',lost);
    const tablet = window.matchMedia('(min-width: 761px) and (max-width: 1100px)');
    const resize=new ResizeObserver(()=>{
      const {width,height}=container.getBoundingClientRect();
      renderer.setSize(width,height); camera.aspect=width/height;
      const halfView = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.min(camera.aspect, 1));
      const orbitRadiusAtMaxZoom = 4.8;
      camera.position.z = tablet.matches ? Math.max(10.8, orbitRadiusAtMaxZoom / Math.sin(halfView)) : 10.8;
      camera.updateProjectionMatrix();
    }); resize.observe(container);
    let visible=true;
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;}); observer.observe(container);
    const clock=new THREE.Clock();
    onAvailability(true);
    renderer.setAnimationLoop(()=>{
      const delta=Math.min(clock.getDelta(),.05);
      if(!visible||document.hidden)return;
      if(seenReset!==state.current.reset){targetX=.16;targetY=-.3;seenReset=state.current.reset;}
      if(!dragging&&state.current.playing)targetY+=delta*.09;
      world.rotation.x+=(targetX-world.rotation.x)*.08;
      world.rotation.y+=(targetY-world.rotation.y)*.08;
      world.scale.lerp(new THREE.Vector3(state.current.zoom,state.current.zoom,state.current.zoom),.08);
      if(state.current.playing){globe.rotation.y+=delta*.04;grid.rotation.y=globe.rotation.y;nodes.forEach(n=>{n.rotation.y+=delta*.13;});}
      renderer.render(scene,camera);
    });
    return()=>{
      onAvailability(false);
      renderer.setAnimationLoop(null); resize.disconnect();observer.disconnect();
      canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('webglcontextlost',lost);
      scene.traverse(object=>{if(object instanceof THREE.Mesh||object instanceof THREE.Line){object.geometry.dispose();const mats=Array.isArray(object.material)?object.material:[object.material];mats.forEach(m=>m.dispose());}});
      renderer.dispose();canvas.remove();
    };
  },[]);

  return <div className="universe-render" ref={host}>
    {failed&&<div className="scene-fallback"><div className="fallback-globe">K.</div><p>3D isn’t available on this device.</p><a href="#projects">Explore all projects below <span aria-hidden="true">↗</span></a></div>}
  </div>;
}
