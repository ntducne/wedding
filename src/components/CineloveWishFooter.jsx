import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Heart, MessageCircle, X } from 'lucide-react';
import { Modal } from '@heroui/react';
import Guestbook from './Guestbook';
import { RSVP_CONFIG } from '../config';

export default function CineloveWishFooter() {
  const [wishes, setWishes] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showWishes, setShowWishes] = useState(true);
  const [loadError, setLoadError] = useState('');
  const controller = useRef(null);
  const loadWishes = useCallback(async () => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    try {
      const response = await fetch(RSVP_CONFIG.apiUrl, { signal: request.signal });
      const data = await response.json();
      if (!response.ok || data.ok !== true || !Array.isArray(data.wishes)) throw new Error(data.message || 'Chưa tải được lời chúc.');
      setWishes(data.wishes.filter(wish => wish.name && wish.message).slice(0, 50));
      setLoadError('');
    } catch (error) {
      if (error.name !== 'AbortError') setLoadError(error.message || 'Chưa tải được lời chúc.');
    }
  }, []);
  useEffect(() => {
    loadWishes();
    const interval = window.setInterval(loadWishes, 60000);
    return () => { controller.current?.abort(); window.clearInterval(interval); };
  }, [loadWishes]);
  return <>
    <div className="cine-wish-footer">
      {showWishes && wishes.length > 0 && <div className="cine-wish-window" aria-label="Lời chúc từ khách mời">
        <div className="cine-wish-track is-scrolling" style={{ '--cine-wish-duration': `${Math.max(18, wishes.length * 4)}s` }}>
          {[0, 1].map(copy => <div className="cine-wish-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {wishes.map((wish, index) => <article className="cine-wish-bubble" key={wish.id || `${index}-${wish.name}`}>
              <span aria-hidden="true">{wish.emoji || '💖'} </span><strong>{wish.name}: </strong><span>{wish.message}</span>
            </article>)}
          </div>)}
        </div>
      </div>}
      <div className="cine-wish-toolbar">
        <button className="cine-wish-compose" onClick={() => setIsFormOpen(true)}><span>Gửi lời chúc…</span><MessageCircle size={19} /></button>
        <button className="cine-wish-toggle" aria-label={showWishes ? 'Ẩn lời chúc đang chạy' : 'Hiện lời chúc đang chạy'} aria-pressed={showWishes} onClick={() => setShowWishes(value => !value)}><Heart size={19} fill={showWishes ? 'currentColor' : 'none'} /></button>
      </div>
    </div>
    <Modal isOpen={isFormOpen} onOpenChange={setIsFormOpen}>
      <Modal.Backdrop className="bg-black/25 backdrop-blur-[2px]" isDismissable>
        <Modal.Container placement="center" scroll="outside" className="!p-3 sm:!p-4">
          <Modal.Dialog aria-label="Gửi lời chúc" data-lenis-prevent className="cine-wish-dialog w-full max-w-xl bg-white rounded-3xl p-5 sm:p-7 shadow-2xl max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain">
            <Modal.CloseTrigger aria-label="Đóng form lời chúc" className="absolute top-3 right-3 p-2 rounded-full hover:bg-black/5 text-[#8B0000]"><X size={20} /></Modal.CloseTrigger>
            <h2 className="font-serif text-3xl text-[#8B0000] font-normal mb-2">Gửi lời chúc</h2>
            <p className="text-sm text-[#79515C] leading-6 mb-5">Gửi đôi lời yêu thương đến cô dâu và chú rể.</p>
            {loadError && <p role="status" className="text-xs text-[#79515C] mb-3">{loadError}</p>}
            <Guestbook formOnly onWishSaved={loadWishes} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  </>;
}
