import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin.js';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin.js';
import { Flip } from 'gsap/Flip.js';
import { CustomEase } from 'gsap/CustomEase.js';
import Lenis from 'lenis';

// Register plugins once
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, MorphSVGPlugin, Flip, CustomEase);

  // Set high-performance defaults
  gsap.defaults({
    ease: 'power3.out',
    duration: 0.9,
    force3D: true,
  });

  // Custom luxury easing curves
  try {
    CustomEase.create('luxuryEase', 'M0,0 C0.16,1 0.3,1 1,1');
    CustomEase.create('smoothDecel', 'M0,0 C0.05,0.7 0.1,1 1,1');
    CustomEase.create('royalMorph', 'M0,0 C0.45,0.05 0.25,1 1,1');
  } catch (e) {
    // CustomEase fallback
  }
}

let lenisInstance = null;
let tickerCallback = null;

/**
 * Initialize Lenis smooth scrolling and synchronize with GSAP ScrollTrigger
 */
export function initSmoothScroll(options = {}) {
  if (typeof window === 'undefined') return null;

  // Check reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    return null;
  }

  if (lenisInstance) {
    return lenisInstance;
  }

  try {
    lenisInstance = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
      infinite: false,
      ...options,
    });

    // Synchronize Lenis scroll events with GSAP ScrollTrigger
    lenisInstance.on('scroll', ScrollTrigger.update);

    // Bind Lenis animation frame to GSAP ticker for synchronized 60/120Hz rendering
    tickerCallback = (time) => {
      lenisInstance?.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return lenisInstance;
  } catch (err) {
    console.warn('[SmoothScroll] Error initializing Lenis:', err);
    return null;
  }
}

/**
 * Destroy Lenis instance and remove ticker listener
 */
export function destroySmoothScroll() {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

/**
 * Get active Lenis instance
 */
export function getLenis() {
  return lenisInstance;
}

/**
 * Smoothly scroll to target element or position with luxury deceleration
 */
export function smoothScrollTo(target, options = {}) {
  if (typeof window === 'undefined') return;

  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target, {
      offset: options.offset ?? -40,
      duration: options.duration ?? 1.35,
      easing: options.easing ?? ((t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))),
      immediate: options.immediate ?? false,
      lock: options.lock ?? false,
      onComplete: options.onComplete,
    });
  } else {
    // Fallback if Lenis is not active
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    if (typeof target === 'string') {
      const el = document.querySelector(target);
      if (el) {
        const scrollMargin = Number.parseFloat(window.getComputedStyle(el).scrollMarginTop) || 0;
        const top = el.getBoundingClientRect().top + window.scrollY - scrollMargin + (options.offset ?? -40);
        window.scrollTo({ top, behavior });
      }
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior });
    }
    if (options.onComplete) {
      setTimeout(options.onComplete, 800);
    }
  }
}

/**
 * Pause smooth scroll (e.g., when a full-screen modal or envelope opens)
 */
export function pauseScroll() {
  if (lenisInstance) {
    lenisInstance.stop();
  }
}

/**
 * Resume smooth scroll (e.g., when modal closes)
 */
export function resumeScroll() {
  if (lenisInstance) {
    lenisInstance.start();
  }
}

export { gsap, ScrollTrigger, ScrollToPlugin, MorphSVGPlugin, Flip, CustomEase };
export default gsap;
