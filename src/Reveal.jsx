import React, { useRef } from 'react';
import { useInView } from 'framer-motion';

export default function Reveal({
  as = 'div',
  delay = 0,
  duration = 0.55,
  y = 16,
  className = '',
  style = {},
  children,
  ...props
}) {
  const elementRef = useRef(null);
  const isInView = useInView(elementRef, { once: true, margin: '0px 0px -8% 0px' });

  const Component = as;

  return (
    <Component
      ref={elementRef}
      className={`wedding-reveal ${className}`}
      data-reveal={isInView ? 'visible' : 'pending'}
      style={{ '--reveal-distance': `${y}px`, '--reveal-duration': `${duration}s`, '--reveal-delay': `${delay}s`, ...style }}
      {...props}
    >
      {children}
    </Component>
  );
}
