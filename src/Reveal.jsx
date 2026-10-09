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

    const initialState = {
      opacity: 0,
      y: y,
      scale: scale,
      filter: blur > 0 ? `blur(${blur}px)` : 'none',
      willChange: 'transform, opacity, filter',
      force3D: true,
    };
    let hasRevealed = false;

    const reveal = () => {
      gsap.killTweensOf(el);
      gsap.fromTo(el, hasRevealed ? {
        opacity: 1,
        y: 12,
        scale: 0.995,
        filter: 'blur(1px)',
      } : initialState, {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        duration: hasRevealed ? Math.min(duration, 0.55) : duration,
        delay: hasRevealed ? 0 : delay,
        ease: 'power3.out',
        clearProps: 'willChange,filter',
      });
      hasRevealed = true;
    };

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: reveal,
      onEnterBack: reveal,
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
