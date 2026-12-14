import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function LoveWeddingV2Viewer({ images, initialIndex, onClose }) {
  const [index, setIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(1);
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const change = delta => { setDirection(Math.sign(delta)); setIndex(value => (value + delta + images.length) % images.length); };
  useEffect(() => {
    const active = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current.querySelector('button').focus({ preventScroll: true });
    const key = event => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') { event.preventDefault(); change(1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); change(-1); }
      if (event.key === 'Tab') {
        const buttons = ref.current.querySelectorAll('button');
        if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons[buttons.length - 1].focus(); }
        else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) { event.preventDefault(); buttons[0].focus(); }
      }
    };
    window.addEventListener('keydown', key);
    return () => { document.body.style.overflow = overflow; window.removeEventListener('keydown', key); active?.focus({ preventScroll: true }); };
  }, [onClose]);
  return <div ref={ref} className="lv2-ui lv2-lightbox" role="dialog" aria-modal="true" aria-label="Album ảnh cưới">
    <header><span>{index + 1} / {images.length}</span><button aria-label="Đóng" onClick={onClose}><X /></button></header>
    <div className="lv2-lightbox-stage" onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <AnimatePresence initial={false} custom={direction}>
        <motion.div key={index} className="lv2-lightbox-slide" custom={direction} variants={{ enter: d => ({ x: reduced ? 0 : `${d * 100}%` }), center: { x: 0 }, leave: d => ({ x: reduced ? 0 : `${d * -100}%` }) }} initial="enter" animate="center" exit="leave" transition={{ duration: reduced ? 0 : .25 }} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={.8} onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 50 || Math.abs(info.velocity.x) > 500) change(info.offset.x < 0 ? 1 : -1); }}>
          <img src={images[index].src} alt={images[index].alt} draggable={false} />
        </motion.div>
      </AnimatePresence>
      <button className="lv2-lightbox-prev" aria-label="Ảnh trước" onClick={() => change(-1)}><ChevronLeft /></button><button className="lv2-lightbox-next" aria-label="Ảnh sau" onClick={() => change(1)}><ChevronRight /></button>
    </div>
    <div className="lv2-lightbox-thumbs">{images.map((image, i) => <button key={image.src} aria-label={`Ảnh ${i + 1}`} aria-current={index === i ? 'true' : undefined} onClick={() => { setDirection(i > index ? 1 : -1); setIndex(i); }}><img {...image} sizes="84px" loading="lazy" /></button>)}</div>
  </div>;
}
