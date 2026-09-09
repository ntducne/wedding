import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';


export default function Reveal({ as = 'div', delay = 0, className = '', style, whileHover, children, ...props }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.12 });
  const reducedMotion = useReducedMotion();
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (!inView) setFinished(false);
  }, [inView]);
  const visible = inView || reducedMotion;
  const Component = motion[as];

  const animation = as === 'div' || whileHover ? 'animate__fadeIn' : 'animate__fadeInUp';

  return (
    <Component
      {...props}
      ref={ref}
      whileHover={whileHover}
      data-reveal={visible ? 'visible' : 'pending'}
      className={`wedding-reveal ${className} ${visible && !finished && !reducedMotion ? `animate__animated ${animation}` : ''}`}
      style={{ ...style, animationDelay: reducedMotion ? '0s' : `${delay}s` }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setFinished(true);
      }}
    >
      {children}
    </Component>
  );
}
