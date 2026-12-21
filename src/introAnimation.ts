import { framePaths, takes } from './workbench';

const clamp = (x: number) => Math.max(0, Math.min(x, 1));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
function place(el: HTMLElement, x: number, y: number, scale: number) {
  el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')';
}

// Read the final positions once, then animate the mockup's 900 × 720 camera
// directly so playback doesn't trigger React renders or layout reads per frame.
export function animateIntro(intro: HTMLElement, take: number, finish: () => void) {
  const site = document.getElementById('projects')!;
  const find = (selector: string) => intro.querySelector<HTMLElement>(selector)!;
  const canvas = intro.querySelector('canvas')!;
  const camera = find('.camera'),
    still = find('.still'),
    screenPanel = find('.camera .monitor'),
    projectImage = find('.project-image');
  const bot = find('.bot'),
    lamp = find('.bot i'),
    sun = find('.dawn'),
    grid = find('.orbit-grid'),
    disk = find('.cartridge');
  const meter = find('.meter i'),
    chapter = find('.chapter'),
    elapsed = find('.elapsed');
  const scene = takes[take];
  const paths = take === 2 ? framePaths.slice(-1) : framePaths;
  const pictures = paths.map((path) => {
    const image = new Image();
    image.src = path;
    return image;
  });
  let stopped = false,
    frame = 0;
  for (const el of [camera, bot, disk, sun, grid]) el.style.opacity = '0';
  const timeout = window.setTimeout(finish, 3000);
  const images = [...pictures, ...intro.querySelectorAll('img')];
  Promise.all(images.map((image) => image.decode()))
    .then(() => {
      if (stopped) return;
      clearTimeout(timeout);
      const context = canvas.getContext('2d');
      if (!context || window.scrollY > 2) {
        finish();
        return;
      }
      play(context);
    })
    .catch(() => {
      if (!stopped) finish();
    });

  function play(context: CanvasRenderingContext2D) {
    find('.stage').classList.add('playing');
    const desk = site.querySelector('.machine')!.getBoundingClientRect(),
      rover = site.querySelector('.rover')!.getBoundingClientRect();
    const w = innerWidth,
      h = innerHeight,
      unit = Math.min(w, h),
      mid = w / 2;
    const start = performance.now();
    let prev = -1;
    function draw(now: number) {
      if (stopped) return;
      const t = clamp((now - start) / scene.duration);
      const segment = (a: number, b: number) => clamp((t - a) / (b - a));
      const smooth = (a: number, b: number) => ease(segment(a, b));
      const landing = smooth(scene.exit, 1);
      const wipe = smooth(0.765, 0.985);
      const orbit = take === 0 ? segment(0, 0.342) : take === 1 ? segment(0.29, 0.63) : 1;
      const at = Math.round(orbit * (pictures.length - 1));
      if (prev !== at) {
        context.clearRect(0, 0, 900, 720);
        context.drawImage(pictures[at], 0, 0, 900, 720);
        prev = at;
      }
      const cross = smooth(scene.boot - 0.055, scene.boot);
      canvas.style.opacity = String(1 - cross);
      still.style.opacity = String(cross);
      let scale, x, y;
      if (take === 0) {
        const reveal = smooth(0.045, 0.36),
          push = smooth(0.32, 0.6);
        scale = mix(Math.max(h / 470, w / 1060), Math.min(w / 710, h / 740), reveal);
        scale = mix(scale, Math.min(w / 500, h / 450), push);
        x = mid - mix(450, 428, push) * scale;
        y = h * 0.49 - mix(360, 330, push) * scale;
        camera.style.opacity = String(1);
      } else if (take === 1) {
        const arrive = smooth(0.3, 0.65);
        scale = Math.min(w / 740, h / 820) * mix(0.76, 1, arrive);
        x = mid - (450 - 270 * (1 - arrive)) * scale;
        y = h * 0.47 - (360 + 105 * (1 - arrive)) * scale;
        camera.style.opacity = String(smooth(0.31, 0.51));
      } else {
        const approach = smooth(0.19, 0.52),
          back = smooth(0.56, 0.78);
        scale = Math.min(w / 395, h / 525) * mix(0.72, 1, approach);
        scale = mix(scale, Math.min(w / 680, h / 770), back);
        x = mid - mix(520, 450, back) * scale;
        y = h * 0.46 - mix(465, 360, back) * scale;
        camera.style.opacity = String(smooth(0.21, 0.4));
      }
      scale = mix(scale, desk.width / 900, landing);
      x = mix(x, desk.x, landing);
      y = mix(y, desk.y, landing);
      place(camera, x, y, scale);
      const power = smooth(scene.boot, scene.boot + 0.065);
      screenPanel.style.opacity = String(clamp(power * 6));
      screenPanel.style.transform =
        'matrix(1,.12351,0,1,0,0) translateY(' +
        (1 - power) * 49 +
        '%) scaleY(' +
        (power * 0.98 + 0.02) +
        ')';
      meter.style.transform = 'scaleX(' + segment(scene.boot + 0.03, 0.82) + ')';
      projectImage.style.opacity = String(smooth(0.825, 0.904));
      if (take === 1) {
        const arrive = 1 - (1 - segment(0, 0.27)) ** 3,
          drive = smooth(0.31, 0.71);
        const fade = 1 - smooth(0.3, 0.65);
        grid.style.opacity = String(fade);
        sun.style.opacity = String(fade);
        sun.style.transform =
          'translate(-50%,' + (-42 - 8 * arrive) + '%) scale(' + (1 - 0.12 * (1 - arrive)) + ')';
        lamp.style.opacity = String((1 - drive) * (0.5 + 0.5 * Math.sin(t * 44)));
        const size = mix(unit * 1.01, 300 * scale, drive);
        const roll = mid + unit * 0.64 * (1 - arrive) - size / 2;
        const bump = Math.sin(t * 90) * unit * 0.003 * (1 - drive);
        const parkX = mix(x + 50 * scale, rover.x, landing);
        const parkY = mix(y + 451 * scale, rover.y, landing);
        place(
          bot,
          mix(roll, parkX, drive),
          mix(h * 0.496 - size / 3, parkY, drive) + bump,
          mix(size, rover.width, landing) / 600,
        );
        bot.style.opacity = String(1);
      } else {
        const roll = smooth(0.755, 0.976);
        lamp.style.opacity = String(0);
        bot.style.opacity = String(smooth(0.76, 0.85));
        const left = mix(x - 128 * scale, rover.x, roll);
        const top = mix(y + 470 * scale, rover.y, landing);
        place(bot, left, top, mix(250 * scale, rover.width, landing) / 600);
      }
      if (take === 2) {
        const tilt = smooth(0, 0.32),
          aim = smooth(0.235, 0.47),
          insert = smooth(0.49, 0.575);
        const slotX = x + 505 * scale,
          slotY = y + 494 * scale;
        const span = mix(unit * 0.46, 90 * scale, aim);
        const dx = mix(mid, slotX + 31 * scale * insert, aim);
        const dy = mix(h * 0.49 - span * 0.49, slotY - 29 * scale * insert, aim);
        const yaw = mix(-41, 12, tilt) * (1 - aim);
        disk.style.transform =
          'translate3d(' +
          (dx - 150) +
          'px,' +
          dy +
          'px,0) scale(' +
          span / 300 +
          ') perspective(' +
          (1000 + aim * 9000) +
          'px) rotateZ(' +
          mix(-12 + 17 * tilt, 7, aim) +
          'deg) rotateY(' +
          yaw +
          'deg) rotateX(' +
          mix(9, 69, aim) +
          'deg) skewX(' +
          -17 * aim +
          'deg)';
        disk.style.clipPath = 'inset(' + insert * 100 + '% -20% -24%)';
        disk.style.opacity = String(1 - smooth(0.56, 0.58));
      }
      chapter.style.opacity = String(1 - smooth(0.765, 0.87));
      site.style.setProperty('--show-header', String(smooth(0.925, 1)));
      elapsed.style.transform = 'scaleX(' + t + ')';
      intro.style.setProperty('--wash', String(1 - wipe));
      if (t === 1) finish();
      else frame = requestAnimationFrame(draw);
    }

    draw(start);
  }
  return () => {
    stopped = true;
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    site.style.removeProperty('--show-header');
  };
}
