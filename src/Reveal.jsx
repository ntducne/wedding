import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from './utils/gsapConfig';

export default function Reveal({
  as = 'div',
  delay = 0,
  duration = 0.95,
  y = 35,
  scale = 0.98,
  blur = 4,
  className = '',
  style = {},
  whileHover,
  children,
  stagger = 0,
  ...props
}) {
  const elementRef = useRef(null);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) return;

    // Check prefers-reduced-motion
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      gsap.set(el, { opacity: 1, y: 0, scale: 1, filter: 'none' });
      return;
    }

    // Set initial GPU-accelerated state
    gsap.set(el, {
      opacity: 0,
      y: y,
      scale: scale,
      filter: blur > 0 ? `blur(${blur}px)` : 'none',
      willChange: 'transform, opacity, filter',
      force3D: true,
    });

    // Create ScrollTrigger tween
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () => {
        gsap.to(el, {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: duration,
          delay: delay,
          ease: 'power3.out',
          clearProps: 'willChange,filter',
        });
      },
    });

    return () => {
      trigger.kill();
      gsap.killTweensOf(el);
    };
  }, [delay, duration, y, scale, blur]);

  const Component = as;

  return (
    <Component
      ref={elementRef}
      className={`wedding-reveal transform-gpu ${className}`}
      style={style}
      {...props}
    >
      {children}
    </Component>
  );
}
