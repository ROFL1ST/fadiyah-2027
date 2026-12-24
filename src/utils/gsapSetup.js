import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { Physics2DPlugin } from 'gsap/Physics2DPlugin';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Flip } from 'gsap/Flip';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';

gsap.registerPlugin(
  ScrollTrigger,
  SplitText,
  ScrambleTextPlugin,
  Physics2DPlugin,
  MorphSVGPlugin,
  DrawSVGPlugin,
  MotionPathPlugin,
  Flip,
  Draggable,
  InertiaPlugin
);

export {
  gsap,
  ScrollTrigger,
  SplitText,
  ScrambleTextPlugin,
  Physics2DPlugin,
  MorphSVGPlugin,
  DrawSVGPlugin,
  MotionPathPlugin,
  Flip,
  Draggable,
  InertiaPlugin,
};

const DEFAULT_COLORS = ['#F0C26B', '#B8CEE8', '#F5F2EB', '#6FA1E8'];

/**
 * Spawns a real GSAP Physics2DPlugin gravity spark burst inside containerEl.
 * Each spark DOM node cleans itself up onComplete to prevent leaks.
 */
export function spawnPhysicsBurst(
  containerEl,
  x,
  y,
  {
    count = 18,
    colors = DEFAULT_COLORS,
    minVelocity = 90,
    maxVelocity = 290,
    gravity = 360,
    duration = 1.05,
    size = 6,
  } = {}
) {
  if (!containerEl || typeof document === 'undefined') return;

  // Keep mobile GPUs locked at 60fps during boss bursts without losing visual punch
  const actualCount =
    typeof window !== 'undefined' && window.innerWidth < 768
      ? Math.min(count, 10)
      : count;

  const nodes = [];
  for (let i = 0; i < actualCount; i += 1) {
    const el = document.createElement('span');
    const sparkSize = Math.max(3, Math.round(size * (0.65 + Math.random() * 0.7)));
    el.className = 'physics-spark';
    el.style.width = `${sparkSize}px`;
    el.style.height = `${sparkSize}px`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.backgroundColor = colors[i % colors.length];
    containerEl.appendChild(el);
    nodes.push(el);

    const angle = (360 / count) * i + (Math.random() - 0.5) * 18;
    const velocity = minVelocity + Math.random() * (maxVelocity - minVelocity);

    gsap.to(el, {
      duration: duration * (0.8 + Math.random() * 0.4),
      physics2D: {
        velocity,
        angle,
        gravity,
        friction: 0.025,
      },
      scale: 0,
      opacity: 0,
      ease: 'power1.in',
      onComplete: () => {
        el.remove();
      },
    });
  }

  return nodes;
}
