import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Modal } from '@heroui/react';
import Guestbook from './Guestbook';
import DesktopPanels from './CineloveDesktopPanels';
import { RSVP_CONFIG } from '../config';

const desktopQuery = window.matchMedia('(min-width: 1280px)');

const LIKE_KEY = 'cl2-liked';
const reactionError = 'Không thể xử lý yêu cầu.';
const readLiked = () => { try { return window.localStorage.getItem(LIKE_KEY) === '1'; } catch { return false; } };

function localReaction(liked) {
  return { liked, count: Number(liked) };
}

async function requestReaction(method, signal) {
  const request = { method, signal };
  if (method === 'POST') {
    request.headers = { 'Content-Type': 'application/json' };
    request.body = '{}';
  }
  const response = await fetch(`${RSVP_CONFIG.apiUrl}?reaction=1`, request);
  if (!response.ok) return null;

  const data = await response.json();
  return data.ok === true ? data : null;
}

export default function CineloveWishFooter({ onOpenGift, music, children }) {
  const [desktop, setDesktop] = useState(desktopQuery.matches);
  useEffect(() => {
    const update = event => setDesktop(event.matches);
    desktopQuery.addEventListener('change', update);
    return () => desktopQuery.removeEventListener('change', update);
  }, []);
  const [wishes, setWishes] = useState([]);
  const [wishOpen, setWishOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [reaction, setReaction] = useState(() => __WEDDING_REACTIONS_BY_IP__ ? undefined : localReaction(readLiked()));
  const [savingLike, setSavingLike] = useState(false);
  const [likeFailed, setLikeFailed] = useState(false);
  const liked = savingLike || reaction?.liked === true;
  const controller = useRef(null);
  const loadWishes = useCallback(async () => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    try {
      const response = await fetch(RSVP_CONFIG.apiUrl, { signal: request.signal });
      const data = await response.json();
      if (!response.ok || data.ok !== true || !Array.isArray(data.wishes)) return;
      setWishes(data.wishes.filter(wish => wish.name && wish.message));
    } catch { /* the marquee simply stays empty when wishes cannot be loaded */ }
  }, []);
  useEffect(() => {
    loadWishes();
    const interval = window.setInterval(loadWishes, 60000);
    return () => { controller.current?.abort(); window.clearInterval(interval); };
  }, [loadWishes]);
  useEffect(() => {
    if (!__WEDDING_REACTIONS_BY_IP__) return;
    const request = new AbortController();
    const loadReaction = async () => {
      const data = await requestReaction('GET', request.signal).catch(() => null);
      if (!request.signal.aborted) setReaction(data);
    };
    loadReaction();
    return () => request.abort();
  }, []);
  const like = async () => {
    if (!__WEDDING_REACTIONS_BY_IP__) {
      setReaction(localReaction(true));
      try { window.localStorage.setItem(LIKE_KEY, '1'); } catch {}
      return;
    }

    setLikeFailed(false);
    setSavingLike(true);
    const data = await requestReaction('POST').catch(() => null);
    if (data?.liked === true) setReaction(data);
    else setLikeFailed(true);
    setSavingLike(false);
  };
  const marquee = wishes.slice(0, 50);
  return <>
    {desktop && <DesktopPanels music={music} wishes={wishes} onCompose={() => setWishOpen(true)} />}
    <div className="cl2-ui">
      {!desktop && <button type="button" className={`cl2-audio${music.playing ? ' is-playing' : ''}`} onClick={music.toggle} aria-label={music.playing ? 'Tắt nhạc' : 'Bật nhạc'} aria-pressed={music.playing}>
        <span className="cl2-audio-disc"><img src="/assets/cl2/audio-1.png" alt="" /></span>
        {!music.playing && <span className="cl2-audio-cancel" aria-hidden="true" />}
      </button>}
      {children}
      {marquee.length > 0 && <div className={`cl2-blessings${collapsed ? ' is-hidden' : ''}`} aria-label="Lời chúc từ khách mời">
        <div className="cl2-blessing-track" style={{ '--cl2-blessing-duration': `${Math.max(12, marquee.length * 4)}s` }}>
          {[0, 1].map(copy => <div className="cl2-blessing-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {marquee.map((wish, index) => <div className="cl2-blessing" key={wish.id || `${index}-${wish.name}`}><strong>{wish.name}</strong>: {wish.message}</div>)}
          </div>)}
        </div>
      </div>}
      <div className={`cl2-toolbar${collapsed ? ' is-hidden' : ''}`}>
        {likeFailed && <span className="cl2-reaction-error" role="alert">{reactionError}</span>}
        <button type="button" className="cl2-compose" onClick={() => setWishOpen(true)}><span>Gửi lời chúc...</span><img src="/assets/cl2/message.39d946df.png" alt="" /></button>
        <div className="cl2-toolbar-actions">
          <button type="button" className="cl2-round" onClick={onOpenGift} aria-label="Gửi quà mừng cưới"><img src="/assets/cl2/gift-box.7c16c184.png" alt="" /></button>
          <button type="button" className={`cl2-round${liked ? ' is-liked' : ''}`} onClick={like} aria-label="Thích thiệp" aria-pressed={liked} disabled={reaction === undefined || liked}>
            <img src="/assets/cl2/like.b9cae076.png" alt="" />
            {reaction?.count > 0 && <span className="cl2-count">{reaction.count}</span>}
          </button>
        </div>
      </div>
      <button type="button" className={`cl2-toggle${collapsed ? ' is-collapsed' : ''}`} onClick={() => setCollapsed(value => !value)} aria-label={collapsed ? 'Mở thanh công cụ' : 'Đóng thanh công cụ'} aria-expanded={!collapsed}>
        <span className="cl2-toggle-pill"><img className="cl2-toggle-thumb" src="/assets/cl2/photos/C9Z1NCcZHb-1x.webp?v=b16a9ffa" alt="" /></span>
        {!collapsed && <svg className="cl2-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>}
      </button>
    </div>
    <Modal isOpen={wishOpen} onOpenChange={setWishOpen}>
      <Modal.Backdrop className="cl2-wish-backdrop bg-black/30" isDismissable>
        <Modal.Container placement="center" scroll="outside" className="cl2-wish-container !p-3 sm:!p-4">
          <Modal.Dialog aria-label="Gửi lời chúc" className="cl2-wish-dialog w-full max-w-xl bg-white rounded-3xl p-5 sm:p-7 shadow-2xl max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain">
            <Modal.CloseTrigger aria-label="Đóng form lời chúc" className="absolute top-3 right-3 p-2 rounded-full hover:bg-black/5 text-[#8B0000]"><X size={20} /></Modal.CloseTrigger>
            <h2 className="font-serif text-3xl text-[#8B0000] font-normal mb-2">Gửi lời chúc</h2>
            <p className="text-sm text-[#79515C] leading-6 mb-5">Gửi đôi lời yêu thương đến cô dâu và chú rể.</p>
            <Guestbook onWishSaved={loadWishes} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  </>;
}
