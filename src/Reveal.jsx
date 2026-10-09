import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from './utils/gsapConfig';

export default function Reveal({
  as = 'div',
  delay = 0,
  duration = 0.6,
  y = 20,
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
      gsap.set(el, { opacity: 1, y: 0 });
      return;
    }

    const initialState = {
      opacity: 0,
      y: y,
    };
    let hasRevealed = false;

    const reveal = () => {
      gsap.killTweensOf(el);
      gsap.fromTo(el, hasRevealed ? {
        opacity: 1,
        y: 8,
      } : initialState, {
        opacity: 1,
        y: 0,
        duration: hasRevealed ? Math.min(duration, 0.35) : duration,
        delay: hasRevealed ? 0 : delay,
        ease: 'power3.out',
      });
      hasRevealed = true;
    };

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: reveal,
    });

    return () => {
      trigger.kill();
      gsap.killTweensOf(el);
    };
  }, [delay, duration, y]);

  const Component = as;

  return (
    <Component
      ref={elementRef}
      className={`wedding-reveal ${className}`}
      style={style}
      {...props}
    >
      {children}
    </Component>
  );
}
