import { useEffect, useId, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildRover } from './rover';
import { cancelsSelection, dampingFactor, nearestYaw, orbitDelta, traversalStep } from './sceneControls';
import { createRenderLoop } from './renderLoop';

type Props = {
  index: number;
  onStep: (step: number) => void;
  onSelect: (element: HTMLElement) => void;
  onAvailability: (available: boolean) => void;
  onZoom: (amount: number) => void;
  playing: boolean;
  zoom: number;
  reset: number;
  reduced: boolean;
};
const HOME_PITCH = 0.195;
const HOME_YAW = 0.42;

export default function Robot(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const wake = useRef<() => void>(() => {});
  const state = useRef(props);
  state.current = props;
  const instructionsId = useId();

  useEffect(() => {
    const container = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      state.current.onAvailability(false);
      return;
    }
    const canvas = renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'application');
    canvas.setAttribute('aria-label', 'Interactive mobile robot');
    canvas.setAttribute('aria-describedby', instructionsId);
    container.prepend(canvas);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-4, 4, 3.5, -3.5, 0.1, 100);
    camera.position.z = 15;
    const world = new THREE.Group();
    scene.add(world);
    world.rotation.set(HOME_PITCH, HOME_YAW, 0);
    const rover = buildRover();
    world.add(rover.root);
    rover.root.position.y = -2.34;
    const room = new RoomEnvironment();
    const generator = new THREE.PMREMGenerator(renderer);
    const studio = generator.fromScene(room, 0, 0.1, 100, { size: 64 });
    generator.dispose();
    room.dispose();
    scene.environment = studio.texture;
    scene.environmentIntensity = 0.68;
    const keyLight = new THREE.DirectionalLight(0xfffafa, 2.75);
    keyLight.position.set(-4, 8, 5);
    keyLight.castShadow = true;
    Object.assign(keyLight.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 21 });
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.normalBias = 0.012;
    keyLight.shadow.bias = -0.0003;
    keyLight.shadow.radius = 3;
    scene.add(keyLight);
    const rim = new THREE.DirectionalLight(0xe8f0ff, 2.2);
    rim.position.set(3, 5, -4);
    scene.add(rim);

    const shade = document.createElement('canvas');
    shade.width = shade.height = 256;
    const ctx = shade.getContext('2d')!;
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (const [stop, alpha] of [
      [0, 0.8],
      [0.32, 0.68],
      [0.39, 0.36],
      [0.5, 0.13],
      [0.74, 0.05],
      [1, 0],
    ])
      gradient.addColorStop(stop, 'rgba(15,19,21,' + alpha + ')');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(6.2, 6.2),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(shade),
        transparent: true,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, 0, 0);
    shadow.raycast = () => {};
    rover.root.add(shadow);

    let targetX = HOME_PITCH,
      targetY = HOME_YAW,
      seenReset = state.current.reset;
    let drag: { id: number; x: number; y: number; moved: boolean; selectionCanceled: boolean } | undefined;
    let hover: { x: number; y: number } | undefined;
    const raycaster = new THREE.Raycaster();
    const hit = (x: number, y: number) => {
      const rect = canvas.getBoundingClientRect();
      raycaster.setFromCamera(
        new THREE.Vector2(((x - rect.left) * 2) / rect.width - 1, 1 - ((y - rect.top) * 2) / rect.height),
        camera,
      );
      return raycaster.intersectObject(rover.root, true)[0]?.object;
    };
    const refreshHover = () => {
      const overRobot = !!(hover && !drag && hit(hover.x, hover.y));
      canvas.style.cursor = drag ? 'grabbing' : overRobot ? 'pointer' : 'grab';
      container.classList.toggle('pointing', overRobot);
    };
    const updateDrag = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x,
        dy = event.clientY - drag.y;
      drag.selectionCanceled = cancelsSelection(dx, dy, drag.selectionCanceled);
      const delta = orbitDelta(dx, dy, drag.moved, event.pointerType);
      if (!delta) return;
      drag.moved = true;
      drag.x = event.clientX;
      drag.y = event.clientY;
      targetY += delta.yaw;
      targetX = Math.max(0.01, Math.min(0.7, targetX + delta.pitch));
    };
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || drag) return;
      event.preventDefault();
      if (event.pointerType === 'mouse') canvas.focus({ preventScroll: true });
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        moved: false,
        selectionCanceled: false,
      };
      hover = undefined;
      refreshHover();
      canvas.setPointerCapture(event.pointerId);
      wake.current();
    };
    const move = (event: PointerEvent) => {
      if (drag && drag.id !== event.pointerId) return;
      updateDrag(event);

      hover = { x: event.clientX, y: event.clientY };
      refreshHover();
      if (drag) wake.current();
    };
    const finishDrag = (position?: { x: number; y: number }) => {
      drag = undefined;
      hover = position;
      refreshHover();
      wake.current();
    };
    const up = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      updateDrag(event);
      const node = !drag.selectionCanceled ? hit(event.clientX, event.clientY) : undefined;
      finishDrag({ x: event.clientX, y: event.clientY });
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      if (node) {
        canvas.focus({ preventScroll: true });
        state.current.onSelect(canvas);
      }
    };
    const cancel = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return;
      finishDrag();
    };

    const leave = () => {
      hover = undefined;
      refreshHover();
    };
    const key = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const step = traversalStep(event.key);
      if (!step && event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      if (step) state.current.onStep(step);
      else if (!event.repeat) state.current.onSelect(canvas);
    };
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || document.activeElement !== canvas) return;
      event.preventDefault();
      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? canvas.clientHeight
            : 1;
      state.current.onZoom(-event.deltaY * unit * 0.001);
    };
    const lost = (event: Event) => {
      event.preventDefault();
      loop.dispose();
      canvas.tabIndex = -1;
      state.current.onAvailability(false);
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', cancel);
    canvas.addEventListener('lostpointercapture', cancel);
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('keydown', key);
    canvas.addEventListener('wheel', wheel, { passive: false });
    canvas.addEventListener('webglcontextlost', lost);

    const resize = new ResizeObserver(() => {
      const { width, height } = container.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height);
      const h = Math.max(6.78, (7.4 * height) / width) / 2;
      camera.top = h;
      camera.bottom = -h;
      camera.right = (h * width) / height;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      wake.current();
    });
    resize.observe(container);
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake.current();
    });
    observer.observe(container);
    let previousTime: number | undefined;
    let elapsed = 0,
      cycle = 1,
      shown = -1,
      ready = false;
    const loop = createRenderLoop((time) => {
      if (!visible || document.hidden || !canvas.width || !canvas.height) {
        previousTime = undefined;
        return false;
      }
      const current = state.current;
      const dt = previousTime === undefined ? 1 / 60 : Math.min(0.08, (time - previousTime) / 1000);
      previousTime = time;
      const blend = current.reduced ? 1 : dampingFactor(dt * 2.6);
      if (seenReset !== current.reset) {
        targetX = HOME_PITCH;
        targetY = nearestYaw(world.rotation.y, HOME_YAW);
        seenReset = current.reset;
      }
      world.rotation.x += (targetX - world.rotation.x) * blend;
      world.rotation.y += (targetY - world.rotation.y) * blend;
      camera.zoom += (current.zoom - camera.zoom) * blend;
      camera.updateProjectionMatrix();
      if (shown !== current.index) {
        if (shown !== -1) cycle = 0;
        shown = current.index;
        rover.setProject(shown);
      }
      const running = current.playing && !drag;
      if (running) elapsed += dt;
      cycle = current.reduced ? 1 : Math.min(1, cycle + dt / 0.68);
      rover.update(elapsed, Math.sin(cycle * Math.PI) ** 2);
      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        current.onAvailability(true);
      }
      if (hover && !drag) refreshHover();
      const moving =
        running ||
        cycle < 1 ||
        Math.abs(targetX - world.rotation.x) > 1e-4 ||
        Math.abs(targetY - world.rotation.y) > 1e-4 ||
        Math.abs(current.zoom - camera.zoom) > 1e-4;
      if (!moving) previousTime = undefined;
      return moving;
    });
    wake.current = loop.invalidate;
    const visibility = () => wake.current();
    document.addEventListener('visibilitychange', visibility);
    loop.invalidate();
    return () => {
      wake.current = () => {};
      loop.dispose();
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', cancel);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('lostpointercapture', cancel);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('keydown', key);
      canvas.removeEventListener('wheel', wheel);

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          object.material.map?.dispose();
          object.material.dispose();
        }
      });
      studio.dispose();
      keyLight.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  useEffect(() => wake.current(), [props.playing, props.zoom, props.reset, props.index, props.reduced]);

  return (
    <div className="robot-render" ref={host} data-lenis-prevent-touch>
      <span className="rover-hint" aria-hidden="true">
        Open project
      </span>
      <p id={instructionsId} className="sr-only">
        Drag to orbit, use arrow keys to change projects and Enter or Space to open details.
      </p>
    </div>
  );
}
