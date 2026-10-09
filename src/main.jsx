import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  Heart,
  Calendar,
  Clock,
  MapPin,
  Volume2,
  VolumeX,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  X,
  Send,
  Sparkles,
  Navigation,
  Menu,
  Mail,
  Compass,
  Utensils,
  Music2,
  Crown,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { Input, Label, ListBox, Modal, Select, TextArea, TextField } from '@heroui/react';
import { MorphIcon } from 'morphicons/react';
import { Heart as HeartShape, Gem as GemShape, Crown as CrownShape, Sparkles as SparklesShape } from 'lucide';
import 'animate.css/animate.min.css';
import './styles.css';
import Reveal from './Reveal';
import RoyalEnvelopeST1558 from './components/RoyalEnvelopeST1558';
import {
  gsap,
  ScrollTrigger,
  initSmoothScroll,
  destroySmoothScroll,
  smoothScrollTo,
  pauseScroll,
  resumeScroll,
} from './utils/gsapConfig';
import WeddingMorphEmblem from './components/WeddingMorphEmblem';
import WeddingDecoration from './components/WeddingDecoration';
import {
  COUPLE_CONFIG,
  WEDDING_CONFIG,
  EVENTS_CONFIG,
  STORY_CONFIG,
  GALLERY_CONFIG,
  DRESS_CODE_CONFIG,
  GIFT_CONFIG,
  RSVP_CONFIG,
  MUSIC_CONFIG,
  NAV_CONFIG,
} from './config';


document.title = `${COUPLE_CONFIG.groom.shortName} & ${COUPLE_CONFIG.bride.shortName} — Thiệp Cưới Hạnh Phúc · ${WEDDING_CONFIG.dateCompact}`;
const metaDesc = document.querySelector('meta[name="description"]');
if (metaDesc) {
  metaDesc.setAttribute('content', `Trân trọng kính mời quý khách đến dự Lễ Thành Hôn của ${COUPLE_CONFIG.groom.shortName} & ${COUPLE_CONFIG.bride.shortName} · ${WEDDING_CONFIG.dateCompact} tại ${EVENTS_CONFIG.reception.locationName}`);
}


class LuxuryAudioEngine {
  constructor() { this.audio = null; }
  async toggle() {
    if (!this.audio) {
      this.audio = new Audio(MUSIC_CONFIG.src);
      this.audio.loop = true;
      this.audio.volume = 0.5;
      this.audio.preload = 'none';
    }
    if (!this.audio.paused) {
      this.audio.pause();
      return false;
    }
    await this.audio.play();
    return true;
  }
}

const audioPlayer = new LuxuryAudioEngine();

function MorphingHeaderMark() {
  const [iconIndex, setIconIndex] = useState(0);
  const icons = [HeartShape, GemShape, CrownShape, SparklesShape];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIconIndex((current) => (current + 1) % icons.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <MorphIcon
      icon={icons[iconIndex]}
      spring="smooth"
      reducedMotion="user"
      size={27}
      strokeWidth={2.2}
      color="#8B0000"
      label="Biểu tượng tình yêu"
    />
  );
}


const GoldenStardust = memo(function GoldenStardust() {
  const reducedMotion = useReducedMotion();
  const particles = useMemo(() => {
    return Array.from({ length: 36 }).map((_, i) => ({
      id: i,
      left: `${2 + ((i * 13) % 36) * (96 / 36)}%`,
      delay: `${-((i * 7.3) % (14 + (i % 5) * 3))}s`,
      duration: `${14 + (i % 5) * 3}s`,
      size: 10 + (i % 4) * 4,
      isStar: i % 2 === 0,
      opacity: 0.45 + (i % 4) * 0.15,
    }));
  }, []);

  if (reducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
      {particles.map((p) => (
        <div
          key={p.id}
          className="stardust-particle"
          style={{
            left: p.left,
            bottom: '-20px',
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        >
          {p.isStar ? (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 24 24"
              fill="#8B0000"
              style={{ opacity: p.opacity }}
            >
              <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
            </svg>
          ) : (
            <svg
              width={p.size}
              height={p.size}
              viewBox="0 0 24 24"
              fill="#E7CE9B"
              style={{ opacity: p.opacity }}
            >
              <circle cx="12" cy="12" r="6" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
});


function LuxuryCountdown() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, WEDDING_CONFIG.targetDate.getTime() - new Date().getTime());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    calc();
    const timer = setInterval(calc, 1000);
    return () => clearInterval(timer);
  }, []);

  const units = [
    { label: 'NGÀY', value: timeLeft.days },
    { label: 'GIỜ', value: timeLeft.hours },
    { label: 'PHÚT', value: timeLeft.minutes },
    { label: 'GIÂY', value: timeLeft.seconds },
  ];

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-xl mx-auto w-full px-1 sm:px-2">
      {units.map((u, i) => (
        <motion.div
          key={u.label}
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 * i }}
          className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-white/10 backdrop-blur-md gold-hairline px-1 sm:px-2 py-3 sm:py-5 text-center shadow-xl group hover:border-[#8B0000] transition-colors"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/15 via-transparent to-transparent pointer-events-none" />
          <span className="font-serif text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-light tracking-tight text-white drop-shadow-md block">
            {String(u.value).padStart(2, '0')}
          </span>
          <span className="text-[10px] sm:text-xs font-bold tracking-[0.12em] sm:tracking-[0.2em] text-white uppercase mt-2 block drop-shadow-sm">
            {u.label}
          </span>
        </motion.div>
      ))}
    </div>
  );
}


function RoyalEnvelopeModal({ isOpen, onClose, onOpenRsvp, onExitComplete }) {
  return <RoyalEnvelopeST1558 isOpen={isOpen} onClose={onClose} onOpenRsvp={onOpenRsvp} onExitComplete={onExitComplete} />;
}


function LuxuryLightbox({ photo, onClose, onPrev, onNext, currentIndex, total }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrev, onNext]);

  if (!photo) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      >
        <button
          onClick={onClose}
          aria-label="Đóng"
          className="absolute top-6 right-6 z-50 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors"
        >
          <X size={24} />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          aria-label="Ảnh trước"
          className="absolute left-6 top-1/2 -translate-y-1/2 text-white/80 hover:text-white bg-white/10 hover:bg-white/25 p-3.5 rounded-full transition-colors hidden sm:block gold-hairline-subtle"
        >
          <ChevronLeft size={28} />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          aria-label="Ảnh sau"
          className="absolute right-6 top-1/2 -translate-y-1/2 text-white/80 hover:text-white bg-white/10 hover:bg-white/25 p-3.5 rounded-full transition-colors hidden sm:block gold-hairline-subtle"
        >
          <ChevronRight size={28} />
        </button>

        <motion.div
          key={photo.src}
          initial={{ scale: 0.93, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.93, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="max-w-5xl max-h-[88vh] flex flex-col items-center"
        >
          <div className="relative overflow-hidden rounded-2xl gold-hairline shadow-2xl">
            <img
              loading="eager"
              decoding="async"
              src={photo.src}
              alt={photo.title}
              className="max-h-[76vh] w-auto max-w-full object-contain"
            />
          </div>

          <div className="mt-4 text-center text-white px-2">
            <h4 className="font-serif text-xl sm:text-2xl font-light mt-1 text-[#FFFFFF]">{photo.title}</h4>
            <p className="text-xs text-white/70 mt-1 font-light max-w-lg mx-auto">{photo.caption}</p>


            <div className="flex sm:hidden items-center justify-center gap-4 mt-4">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPrev();
                }}
                className="px-4 py-2 rounded-full bg-white/15 text-white text-xs flex items-center gap-1.5 border border-white/25 active:scale-95 transition-transform"
              >
                <ChevronLeft size={16} /> Ảnh trước
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNext();
                }}
                className="px-4 py-2 rounded-full bg-white/15 text-white text-xs flex items-center gap-1.5 border border-white/25 active:scale-95 transition-transform"
              >
                Ảnh sau <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}


function WeddingDressIcon() {
  return (
    <svg viewBox="0 0 64 72" width="58" height="64" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M23 9 18 5l-5 9 8 4 4-5M41 9l5-4 5 9-8 4-4-5" />
      <path d="M23 9c2 4 5 6 9 6s7-2 9-6l-3 15c-2 2-4 3-6 3s-4-1-6-3L23 9Z" />
      <path d="M26 24 21 34C18 43 13 51 8 61c14 7 34 7 48 0-5-10-10-18-13-27l-5-10" />
      <path d="M26 27c4 2 8 2 12 0M22 35c6 3 14 3 20 0M24 39 17 59M40 39l7 20M32 40v23" opacity=".72" />
      <path d="M8 61c14 7 34 7 48 0" strokeWidth="2.5" />
    </svg>
  );
}

function RSVPFireworks() {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return;

    let width = 0;
    let height = 0;
    let frame;
    const particles = [];
    const colors = ['#FFD76A', '#FFF2C6', '#F7A8B8', '#FFFFFF', '#E8B34D'];
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const burst = (x, y) => {
      for (let i = 0; i < 54; i++) {
        const angle = (Math.PI * 2 * i) / 54 + Math.random() * 0.12;
        const speed = 1.7 + Math.random() * 3.4;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.012 + Math.random() * 0.009,
          size: 1.5 + Math.random() * 2.3,
          color: colors[i % colors.length],
        });
      }
    };
    resize();
    window.addEventListener('resize', resize);
    const burstTimes = [0, 380, 820, 1350, 1900];
    const burstPositions = [[0.22, 0.32], [0.78, 0.28], [0.5, 0.2], [0.16, 0.57], [0.84, 0.53]];
    let burstsFired = 0;
    const timers = burstTimes.map((delay, index) => window.setTimeout(() => {
      const [x, y] = burstPositions[index];
      burst(width * x, height * y);
      burstsFired += 1;
    }, delay));

    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vx *= 0.988;
        particle.vy = particle.vy * 0.988 + 0.035;
        particle.life -= particle.decay;
        if (particle.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        context.globalAlpha = particle.life;
        context.fillStyle = particle.color;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      if (burstsFired < burstTimes.length || particles.length > 0) {
        frame = window.requestAnimationFrame(draw);
      }
    };
    frame = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frame);
      timers.forEach(window.clearTimeout);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-10 pointer-events-none" aria-hidden="true" />;
}

const EMPTY_RSVP_FORM = {
  name: '',
  phone: '',
  attending: 'yes',
  side: 'both',
  guests: '1',
  message: '',
};

function RoyalRSVPModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({ ...EMPTY_RSVP_FORM });
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedAttendance, setSubmittedAttendance] = useState(null);
  const [showFireworks, setShowFireworks] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const requestControllerRef = useRef(null);

  useEffect(() => {
    if (isOpen) return;
    requestControllerRef.current?.abort();
    requestControllerRef.current = null;
    setFormData({ ...EMPTY_RSVP_FORM });
    setIsSuccess(false);
    setSubmittedAttendance(null);
    setShowFireworks(false);
    setIsLoading(false);
    setErrorMessage('');
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const guests = Number(formData.guests);
    if (formData.attending === 'yes' && (!Number.isInteger(guests) || guests < 1 || guests > 5)) {
      setErrorMessage('Vui lòng nhập số lượng từ 1 đến 5 người.');
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    const controller = new AbortController();
    requestControllerRef.current = controller;

    try {
      const payload = {
        name: formData.name,
        phone: formData.phone,
        attending: formData.attending,
        side: formData.side,
        guests: formData.guests,
        message: formData.message,
      };

      const response = await fetch(RSVP_CONFIG.apiUrl, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const serverMsg = errorData?.message || errorData?.error;
        throw new Error(
          serverMsg
            ? `${serverMsg} (HTTP ${response.status})`
            : `Máy chủ phản hồi mã lỗi HTTP ${response.status}. Vui lòng thử lại!`
        );
      }

      setSubmittedAttendance(payload.attending);
      setShowFireworks(payload.attending === 'yes');
      setIsSuccess(true);
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.error('Error submitting RSVP:', err);
      setErrorMessage(
        err.message || 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại kết nối mạng!'
      );
    } finally {
      if (requestControllerRef.current === controller) requestControllerRef.current = null;
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    onClose();
  };


  return (
    <Modal isOpen={isOpen} onOpenChange={(open) => { if (!open) handleReset(); }}>
      <Modal.Backdrop
        isDismissable
        className="rsvp-modal-backdrop bg-black/10 backdrop-blur-[2px]"
      >
          {isSuccess && showFireworks && <RSVPFireworks />}
          <Modal.Container
            placement="center"
            scroll="outside"
            className="rsvp-modal-container !p-2 sm:!p-4"
          >
          <Modal.Dialog
            aria-label="Xác nhận tham dự"
            data-lenis-prevent
            className="w-full max-w-xl bg-[#FFFFFF] rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl gold-hairline max-h-[calc(100dvh-1rem)] sm:max-h-[92vh] overflow-y-auto overscroll-contain [touch-action:pan-y] [-webkit-overflow-scrolling:touch]"
          >
            <Modal.CloseTrigger
              aria-label="Đóng"
              className="absolute top-4 right-4 sm:top-5 sm:right-5 text-[#3D1821]/60 hover:text-[#3D1821] p-2 rounded-full hover:bg-black/5 transition-colors"
            >
              <X size={20} />
            </Modal.CloseTrigger>

            {isSuccess ? (
              <div className="relative py-5 sm:py-8 text-center">
                <div className="absolute left-2 top-4 text-[#D7AA64]/70" aria-hidden="true"><Sparkles size={22} strokeWidth={1.2} /></div>
                <div className="absolute right-3 top-14 text-[#D7AA64]/70" aria-hidden="true"><Sparkles size={16} strokeWidth={1.2} /></div>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  className="relative w-28 h-28 bg-[#8B0000] text-[#FFF8EE] rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_12px_30px_rgba(139,0,0,0.2)] border-[6px] border-[#FFF0D9]"
                >
                  {submittedAttendance === 'yes' ? <WeddingDressIcon /> : <Mail size={48} strokeWidth={1.3} />}
                </motion.div>
                <span className="text-[10px] font-bold tracking-[0.3em] text-[#8B0000] uppercase block mb-2">
                  {submittedAttendance === 'yes' ? 'HỒI ÂM HOÀN TẤT' : 'ĐÃ NHẬN LỜI HỒI ÂM'}
                </span>
                <h3 className="font-serif text-3xl sm:text-4xl text-[#8B0000] mb-3 font-normal max-w-md mx-auto leading-tight">
                  {submittedAttendance === 'yes' ? 'Trân Trọng Cảm Ơn Quý Khách!' : 'Cảm Ơn Quý Khách Đã Hồi Âm!'}
                </h3>
                <div className="flex items-center justify-center gap-3 mb-5" aria-hidden="true">
                  <span className="w-12 h-px bg-[#D7AA64]" /><Heart size={13} className="text-[#8B0000]" fill="currentColor" /><span className="w-12 h-px bg-[#D7AA64]" />
                </div>
                <p className="text-[#79515C] text-sm leading-relaxed max-w-md mx-auto mb-7 font-light">
                  {submittedAttendance === 'yes'
                    ? 'Phản hồi của quý khách đã được lưu lại trang trọng. Chúng mình rất mong chờ được đón tiếp quý khách tại tiệc mừng!'
                    : 'Chúng mình rất tiếc vì chưa thể đón tiếp quý khách trong ngày vui. Cảm ơn quý khách đã dành thời gian hồi âm và gửi lời chúc đến hai đứa!'}
                </p>
                <button
                  onClick={handleReset}
                  className="px-8 py-3.5 bg-[#8B0000] hover:bg-[#3D1821] text-white rounded-full text-xs font-semibold tracking-widest uppercase transition-colors shadow-md"
                >
                  Đóng thông báo
                </button>
              </div>
            ) : (
              <div>
                <div className="text-center mb-7">
                  <span className="text-[10px] font-bold tracking-[0.35em] text-[#8B0000] uppercase block mb-1.5">
                    XÁC NHẬN THAM DỰ
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl text-[#8B0000] font-normal">
                    Hẹn Gặp Quý Khách
                  </h3>
                  <p className="text-xs text-[#89636D] mt-2 font-light">
                    {RSVP_CONFIG.note}
                  </p>
                </div>


                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-[#8B0000]/10 border border-[#8B0000] text-left flex items-start gap-3 shadow-sm"
                  >
                    <div className="p-1.5 rounded-full bg-[#8B0000]/15 text-[#8B0000] shrink-0 mt-0.5">
                      <AlertCircle size={18} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B0000]">
                        Không thể gửi xác nhận
                      </h4>
                      <p className="text-xs text-[#79515C] mt-1 font-light leading-relaxed">
                        {errorMessage}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setErrorMessage('')}
                      className="text-[#8B0000]/60 hover:text-[#8B0000] p-1 rounded-full hover:bg-black/5 transition-colors"
                      title="Đóng thông báo lỗi"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <TextField value={formData.name} onChange={(value) => setFormData({ ...formData, name: value })} isRequired className="wedding-field min-w-0">
                    <Label className="wedding-label">Họ và tên của quý khách *</Label>
                    <Input type="text"
                      placeholder="Ví dụ: Nguyễn Văn An" className="wedding-control" />
                  </TextField>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TextField value={formData.phone} onChange={(value) => setFormData({ ...formData, phone: value })} className="wedding-field min-w-0">
                      <Label className="wedding-label">Số điện thoại</Label>
                      <Input type="tel"
                        placeholder="0912 345 678" className="wedding-control" />
                    </TextField>

                    <Select value={formData.side}
                      onChange={(value) => setFormData({ ...formData, side: value })} className="wedding-field w-full min-w-0" aria-label="Quý khách là khách của ai?">
                      <Label className="wedding-label">Quý khách là khách của ai?</Label>
                      <Select.Trigger className="wedding-control"><Select.Value /><Select.Indicator /></Select.Trigger>
                      <Select.Popover className="wedding-select-popover"><ListBox><ListBox.Item id="both" textValue="Bạn chung của cả hai">Bạn chung của cả hai</ListBox.Item>
                        <ListBox.Item id="groom" textValue={`Nhà trai (Chú rể ${COUPLE_CONFIG.groom.shortName})`}>Nhà trai (Chú rể {COUPLE_CONFIG.groom.shortName})</ListBox.Item>
                        <ListBox.Item id="bride" textValue={`Nhà gái (Cô dâu ${COUPLE_CONFIG.bride.shortName})`}>Nhà gái (Cô dâu {COUPLE_CONFIG.bride.shortName})</ListBox.Item></ListBox></Select.Popover>
                    </Select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select value={formData.attending}
                      onChange={(value) => setFormData({ ...formData, attending: value })} className="wedding-field w-full min-w-0" aria-label="Quý khách sẽ tham dự chứ?">
                      <Label className="wedding-label">Quý khách sẽ tham dự chứ?</Label>
                      <Select.Trigger className="wedding-control"><Select.Value /><Select.Indicator /></Select.Trigger>
                      <Select.Popover className="wedding-select-popover"><ListBox><ListBox.Item id="yes" textValue="✨ Chắc chắn tôi sẽ tham dự">✨ Chắc chắn tôi sẽ tham dự</ListBox.Item>
                        <ListBox.Item id="no" textValue="💌 Rất tiếc tôi có lịch bận">💌 Rất tiếc tôi có lịch bận</ListBox.Item></ListBox></Select.Popover>
                    </Select>

                    <TextField
                      value={formData.guests}
                      onChange={(value) => setFormData({ ...formData, guests: value })}
                      isRequired={formData.attending === 'yes'}
                      isDisabled={formData.attending === 'no'}
                      className="wedding-field min-w-0"
                    >
                      <Label className="wedding-label">Số người tham dự</Label>
                      <Input type="number" inputMode="numeric" min={1} max={5} step={1} className="wedding-control" />
                    </TextField>
                  </div>

                  <TextField value={formData.message} onChange={(value) => setFormData({ ...formData, message: value })} className="wedding-field min-w-0">
                    <Label className="wedding-label">Lời chúc gửi đến Cô Dâu & Chú Rể</Label>
                    <TextArea rows={2}
                      placeholder="Gửi gắm đôi lời nhắn nhủ yêu thương..." className="wedding-control" />
                  </TextField>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-3 py-3.5 px-6 rounded-xl bg-[#8B0000] hover:bg-[#8B0000] hover:brightness-90 text-white font-semibold text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg transition-colors disabled:opacity-75 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Đang Gửi Xác Nhận...</span>
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        <span>Gửi Xác Nhận Tham Dự</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}
          </Modal.Dialog>
          </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

const Guestbook = memo(function Guestbook() {
  const [sheetWishes, setSheetWishes] = useState([]);
  const [loadWishesError, setLoadWishesError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch(RSVP_CONFIG.apiUrl, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok || data.ok !== true || !Array.isArray(data.wishes)) {
          throw new Error(response.status === 405
            ? 'API trên website chưa được cập nhật để tải lời chúc.'
            : data.message || 'Chưa tải được lời chúc. Vui lòng quay lại sau.');
        }
        setSheetWishes(data.wishes); setLoadWishesError('');
      } catch (err) {
        if (err.name !== 'AbortError') setLoadWishesError(err.message || 'Chưa tải được lời chúc. Vui lòng quay lại sau.');
      }
    };
    load(); const interval = setInterval(load, 60000);
    return () => { controller.abort(); clearInterval(interval); };
  }, []);
  const [newWishName, setNewWishName] = useState('');
  const [newWishRelation, setNewWishRelation] = useState('Bạn bè thân thiết');
  const [newWishMessage, setNewWishMessage] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('🥂');
  const [isWishLoading, setIsWishLoading] = useState(false);
  const [wishErrorMessage, setWishErrorMessage] = useState('');
  const [wishSuccessMessage, setWishSuccessMessage] = useState('');
  const handleAddWish = async (e) => {
    e.preventDefault();
    if (!newWishName.trim() || !newWishMessage.trim()) return;

    setIsWishLoading(true);
    setWishErrorMessage('');
    setWishSuccessMessage('');

    const payload = {
      action: 'wish',
      name: newWishName.trim(),
      relation: newWishRelation,
      message: newWishMessage.trim(),
      emoji: selectedEmoji,
    };

    try {
      const response = await fetch(RSVP_CONFIG.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        const serverMsg = errorData?.message || errorData?.error;
        throw new Error(
          serverMsg
            ? `${serverMsg} (HTTP ${response.status})`
            : `Máy chủ phản hồi mã lỗi HTTP ${response.status}. Vui lòng thử lại sau!`
        );
      }

      const result = await response.json();
      if (result.ok !== true) throw new Error(result.message || 'Chưa xác nhận được lời chúc đã lưu.');
      if (result.sheet !== 'Sổ Lưu Bút' || !Number.isInteger(result.row)) throw new Error('Chưa xác nhận được dòng lưu lời chúc.');
      setWishSuccessMessage(`Đã lưu lời chúc vào tab Sổ Lưu Bút, dòng ${result.row}. Lời chúc sẽ hiển thị sau khi được duyệt.`);
      setNewWishName('');
      setNewWishMessage('');
    } catch (err) {
      console.error('Lỗi khi gửi lời chúc:', err);
      setWishErrorMessage(
        err.message || 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại kết nối mạng!'
      );
    } finally {
      setIsWishLoading(false);
    }
  };

  return (
    <section id="wishes" className="wedding-decorated-section py-28 sm:py-36 px-5 sm:px-8 max-w-6xl mx-auto">
        <WeddingDecoration kind="letter" side="right" />
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#8B0000] block mb-2">
          GUESTBOOK
        </span>
        <h2 className="font-serif text-4xl sm:text-6xl text-[#8B0000] font-normal">
          Sổ Lưu Bút
        </h2>
        <div className="flex items-center justify-center gap-4 my-5 text-[#8B0000]">
          <div className="h-[1px] w-14 bg-[#8B0000]/50" />
          <Heart size={16} fill="currentColor" />
          <div className="h-[1px] w-14 bg-[#8B0000]/50" />
        </div>
        <p className="text-[#79515C] text-base leading-relaxed font-light">
          Mỗi lời chúc phúc từ quý khách là món quà vô giá, tiếp thêm yêu thương cho hành trình trăm năm của đôi bạn trẻ.
        </p>
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-6 sm:gap-8 items-start">
      <div className="glass-luxury-light rounded-3xl p-6 sm:p-8 gold-hairline shadow-2xl">

        {wishErrorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-[#8B0000]/10 border border-[#8B0000] text-left flex items-start gap-3 shadow-sm"
          >
            <div className="p-1.5 rounded-full bg-[#8B0000]/15 text-[#8B0000] shrink-0 mt-0.5">
              <AlertCircle size={18} />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B0000]">
                Không thể gửi lời chúc phúc
              </h4>
              <p className="text-xs text-[#79515C] mt-1 font-light leading-relaxed">
                {wishErrorMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWishErrorMessage('')}
              className="text-[#8B0000]/60 hover:text-[#8B0000] p-1 rounded-full hover:bg-black/5 transition-colors"
              title="Đóng thông báo"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}


        {wishSuccessMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-[#8B0000]/10 border border-[#8B0000] text-left flex items-start gap-3 shadow-sm"
          >
            <div className="p-1.5 rounded-full bg-[#8B0000]/15 text-[#8B0000] shrink-0 mt-0.5">
              <Check size={18} />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8B0000]">
                Gửi Thành Công
              </h4>
              <p className="text-xs text-[#79515C] mt-1 font-light leading-relaxed">
                {wishSuccessMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWishSuccessMessage('')}
              className="text-[#8B0000]/60 hover:text-[#8B0000] p-1 rounded-full hover:bg-black/5 transition-colors"
              title="Đóng thông báo"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}

        <form onSubmit={handleAddWish} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField value={newWishName} onChange={(value) => setNewWishName(value)} isRequired className="wedding-field min-w-0">
              <Label className="wedding-label">Tên của quý khách *</Label>
              <Input type="text"
                placeholder="Nhập tên của bạn..." className="wedding-control" />
            </TextField>

            <Select value={newWishRelation}
              onChange={(value) => setNewWishRelation(value)} className="wedding-field w-full min-w-0" aria-label="Mối quan hệ">
              <Label className="wedding-label">Mối quan hệ</Label>
              <Select.Trigger className="wedding-control"><Select.Value /><Select.Indicator /></Select.Trigger>
              <Select.Popover className="wedding-select-popover"><ListBox><ListBox.Item id="Bạn bè thân thiết" textValue="Bạn bè thân thiết">Bạn bè thân thiết</ListBox.Item>
                <ListBox.Item id="Họ Hàng & Gia Đình" textValue="Họ Hàng & Gia Đình">Họ Hàng & Gia Đình</ListBox.Item>
                <ListBox.Item id="Đồng nghiệp & Đối tác" textValue="Đồng nghiệp & Đối tác">Đồng nghiệp & Đối tác</ListBox.Item>
                <ListBox.Item id="Bạn cô dâu" textValue="Bạn cô dâu">Bạn cô dâu</ListBox.Item>
                <ListBox.Item id="Bạn chú rể" textValue="Bạn chú rể">Bạn chú rể</ListBox.Item></ListBox></Select.Popover>
            </Select>
          </div>

          <TextField value={newWishMessage} onChange={(value) => setNewWishMessage(value)} isRequired className="wedding-field min-w-0">
            <Label className="wedding-label">Lời chúc phúc *</Label>
            <TextArea rows={3}
              placeholder="Gửi gắm những lời chúc tốt đẹp nhất..." className="wedding-control" />
          </TextField>

          <div className="flex flex-col items-stretch gap-5 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#79515C] whitespace-nowrap mr-1">Biểu tượng:</span>
              {['🥂', '💖', '💐', '💍', '🎉', '👑'].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedEmoji(emoji)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-base transition-colors ${selectedEmoji === emoji
                      ? 'bg-[#8B0000] text-white scale-110 shadow-sm'
                      : 'bg-white hover:bg-[#FFFFFF] gold-hairline-subtle'
                    }`}
                >
                  {emoji}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isWishLoading}
              className="w-full whitespace-nowrap px-6 py-3.5 rounded-full bg-[#8B0000] hover:bg-[#8B0000] hover:brightness-90 text-white text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg transition-colors disabled:opacity-70 cursor-pointer disabled:cursor-not-allowed"
            >
              {isWishLoading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Đang Gửi Lời Chúc...</span>
                </>
              ) : (
                <>
                  <Send size={15} />
                  <span>Gửi Lời Chúc Phúc</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      <aside className="guestbook-stream" aria-label="Lời chúc từ khách mời">
        <div className="flex items-center gap-3 mb-5">
          <Heart size={18} className="text-[#8B0000]" />
          <h3 className="font-serif text-2xl text-[#8B0000]">Những lời yêu thương</h3>
        </div>
        {loadWishesError && <p role="status" className="text-sm text-[#603E47] mb-4">{loadWishesError}</p>}
        {sheetWishes.length > 0 ? (
          <div className="guestbook-stream-window">
            <div className="guestbook-stream-track is-scrolling" style={{ '--wish-duration': `${Math.max(12, sheetWishes.length * 3.5)}s` }}>
              {[0, 1].map(copy => (
                <div key={copy} className="guestbook-stream-group" aria-hidden={copy === 1 ? true : undefined}>
                  {sheetWishes.map(wish => (
                    <article key={wish.id} className="guestbook-stream-message">
                      <span aria-hidden="true" className="mr-2">{wish.emoji || '💖'}</span>
                      <strong>{wish.name}: </strong>
                      <span className="whitespace-pre-wrap break-words">{wish.message}</span>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center min-h-64 px-6 text-[#603E47]">
            <Heart size={32} className="text-[#8B0000]/40 mb-4" />
            <p className="font-serif text-xl mb-2">Chờ những lời chúc đầu tiên</p>
            <p className="text-sm leading-6">Lời chúc được duyệt sẽ xuất hiện tại đây.</p>
          </div>
        )}
      </aside>
      </div>
    </section>
  );
});

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isRsvpOpen, setIsRsvpOpen] = useState(false);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [isEnvelopePresent, setIsEnvelopePresent] = useState(false);
  useEffect(() => {
    if (isEnvelopeOpen) setIsEnvelopePresent(true);
  }, [isEnvelopeOpen]);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [activeLightboxIndex, setActiveLightboxIndex] = useState(null);
  const [copiedType, setCopiedType] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isScrollHintVisible, setIsScrollHintVisible] = useState(true);
  const [activeSection, setActiveSection] = useState(null);
  const storyProgressRef = useRef(null);

  // Initialize Lenis smooth scroll engine
  useEffect(() => {
    initSmoothScroll();
    return () => {
      destroySmoothScroll();
    };
  }, []);

  // Love story timeline progress scrub with GSAP ScrollTrigger
  useEffect(() => {
    if (!storyProgressRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(storyProgressRef.current, {
        height: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: '#story',
          start: 'top 75%',
          end: 'bottom 85%',
          scrub: 0.4,
        },
      });
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
      const marker = Math.min(160, window.innerHeight * 0.25);
      let currentSection = null;
      for (const { href } of NAV_CONFIG) {
        const section = document.getElementById(href.slice(1));
        if (section && section.getBoundingClientRect().top <= marker) {
          currentSection = href;
        }
      }
      setActiveSection(currentSection);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);


    const params = new URLSearchParams(window.location.search);
    if (params.get('open') === '1' || params.get('envelope') === '1' || params.get('invite') === '1' || params.get('thiep') === '1') {
      setIsEnvelopeOpen(true);
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const hasOverlay = isRsvpOpen || isEnvelopeOpen || isEnvelopePresent || activeLightboxIndex !== null;
  useEffect(() => {
    if (hasOverlay) {
      pauseScroll();
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const handleEscape = (event) => {
        if (event.key !== 'Escape' || event.defaultPrevented) return;
        setIsRsvpOpen(false);
        setIsEnvelopeOpen(false);
        setActiveLightboxIndex(null);
      };
      document.addEventListener('keydown', handleEscape);
      return () => {
        document.body.style.overflow = previousOverflow;
        document.removeEventListener('keydown', handleEscape);
        resumeScroll();
      };
    } else {
      resumeScroll();
    }
  }, [hasOverlay]);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  useEffect(() => scrollYProgress.on('change', (progress) => {
    setIsScrollHintVisible((visible) => visible ? progress < 0.035 : progress < 0.008);
  }), [scrollYProgress]);

  const reducedMotion = useReducedMotion();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 32, mass: 0.4 });
  const heroImageY = useTransform(smoothProgress, [0, 1], ['-4%', '12%']);
  const heroOpacity = useTransform(smoothProgress, [0, 0.75], [1, 0]);


  const galleryPhotos = GALLERY_CONFIG.photos;
  const galleryLayout = galleryPhotos.map((photo) => ({ photo }));
  const galleryImageDimensions = {
    '/assets/IMG_9535.JPG': [3316, 5120],
    '/assets/IMG_9703.JPG': [2539, 3528],
    '/assets/IMG_9704.JPG': [3354, 5120],
    '/assets/IMG_9726.JPG': [3328, 5120],
    '/assets/IMG_9758.JPG': [3648, 5472],
    '/assets/IMG_9759.JPG': [3648, 5610],
    '/assets/IMG_9761.JPG': [4808, 3426],
    '/assets/IMG_9773.JPG': [3648, 5472],
    '/assets/IMG_9779.JPG': [3648, 5588],
    '/assets/IMG_9786.JPG': [3648, 5566],
  };

  const filteredPhotos = galleryLayout.map((item) => item.photo);

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(''), 2500);
  };

  const handleToggleAudio = async () => {
    try {
      const state = await audioPlayer.toggle();
      setIsAudioPlaying(state);
    } catch (error) {
      setIsAudioPlaying(false);
      console.error('Không thể phát nhạc:', error);
    }
  };

  const scrollTo = (id) => {
    smoothScrollTo(id, { offset: -60, duration: 1.35 });
    setIsMenuOpen(false);
  };

  return (
    <div className="relative min-h-screen bg-[#FFFFFF] text-[#3D1821]">

      <GoldenStardust />


      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleToggleAudio}
          className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-full shadow-2xl backdrop-blur-md gold-hairline transition-colors text-xs font-semibold tracking-wider whitespace-nowrap ${isAudioPlaying
              ? 'bg-[#8B0000] text-white border-[#8B0000] shadow-[0_8px_30px_rgba(139,0,0,0.25)]'
              : 'bg-white/95 text-[#3D1821]'
            }`}
          title={isAudioPlaying ? 'Dừng phát nhạc' : `Phát nhạc lãng mạn (${MUSIC_CONFIG.title})`}
          aria-label={isAudioPlaying ? 'Tắt nhạc' : 'Bật nhạc'}
          aria-pressed={isAudioPlaying}
        >
          {isAudioPlaying ? (
            <>
              <div className="music-sound-wave" aria-hidden="true">
                {[0, 1, 2, 3, 4].map(bar => <span key={bar} style={{ animationDelay: `${bar * -0.17}s` }} />)}
              </div>
              <span className="hidden sm:inline">{MUSIC_CONFIG.title}</span>
            </>
          ) : (
            <>
              <VolumeX size={18} strokeWidth={2.2} className="text-[#8B0000] shrink-0" />
              <span className="hidden sm:inline text-[#8B0000]">Bật nhạc</span>
            </>
          )}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsRsvpOpen(true)}
          className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-[#8B0000] hover:brightness-90 text-white text-xs font-semibold tracking-widest uppercase shadow-xl gold-hairline flex items-center gap-2 whitespace-nowrap"
        >
          <Heart size={18} fill="currentColor" className="text-white shrink-0" />
          <span>Hồi Âm</span>
        </motion.button>
      </div>


      <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-3 sm:pt-5 pointer-events-none transition-colors duration-500">
        <div
          className={`pointer-events-auto max-w-6xl mx-auto rounded-full px-4 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between transition-colors duration-500 shadow-2xl ${isScrolled
              ? 'bg-[#8B0000]/90 backdrop-blur-2xl border border-[#8B0000] text-white shadow-[0_15px_35px_rgba(0,0,0,0.45)]'
              : 'bg-[#5B1722]/85 backdrop-blur-xl border border-[#F6D9DE]/30 text-white shadow-[0_10px_30px_rgba(65,12,24,0.28)]'
            }`}
        >

          <button
            onClick={() => scrollTo('#home')}
            className="flex items-center gap-2 text-left group shrink-0 whitespace-nowrap"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#F8E7BD] bg-[#FFF7E6] ring-2 ring-white/50 flex items-center justify-center p-0.5 shadow-[0_0_12px_rgba(248,231,189,0.55)] group-hover:scale-105 transition-transform overflow-hidden shrink-0">
              <MorphingHeaderMark />
            </div>
            <span className="header-couple-name">
              <span>{COUPLE_CONFIG.groom.nickName}</span>
              <span className="header-couple-ampersand">&</span>
              <span>{COUPLE_CONFIG.bride.nickName}</span>
            </span>
          </button>


          <nav className="hidden xl:flex items-center gap-4 2xl:gap-7 shrink-0">
            {NAV_CONFIG.map(({ href, label }) => (
              <button
                key={href}
                onClick={() => scrollTo(href)}
                aria-current={activeSection === href ? 'location' : undefined}
                className={`text-xs font-medium tracking-[0.14em] hover:text-white transition-colors relative py-1 group whitespace-nowrap shrink-0 ${activeSection === href ? 'text-white' : 'text-white/70'}`}
              >
                {label}
                <span className={`absolute bottom-0 left-0 h-[1.5px] bg-[#FFDCE3] transition-all duration-300 group-hover:w-full ${activeSection === href ? 'w-full' : 'w-0'}`} />
              </button>
            ))}
          </nav>


          <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
            <span className="px-3 sm:px-4 py-2 rounded-full border border-white/25 text-white text-[10px] sm:text-xs font-semibold tracking-[0.08em]">
              {WEDDING_CONFIG.dateCompact}
            </span>
            

            


            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-full hover:bg-white/10 text-white xl:hidden transition-colors shrink-0"
              aria-label="Menu"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>


        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              className="pointer-events-auto xl:hidden max-w-sm mx-auto mt-2 bg-[#8B0000]/95 backdrop-blur-2xl border border-[#8B0000] rounded-2xl p-5 shadow-2xl text-white"
            >
              <div className="flex flex-col gap-2.5">
                {NAV_CONFIG.map(({ href, mobileLabel }) => (
                  <button
                    key={href}
                    onClick={() => scrollTo(href)}
                    aria-current={activeSection === href ? 'location' : undefined}
                    className={`text-left text-xs font-medium tracking-widest uppercase hover:text-white py-2 px-3 rounded-lg border-b border-white/10 transition-colors ${activeSection === href ? 'text-white bg-white/15 border-[#FFDCE3]/60' : 'text-white/70'}`}
                  >
                    {mobileLabel}
                  </button>
                ))}

                
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>


      <section ref={heroRef} id="home" className="hero-composition">
        <motion.div style={{ y: reducedMotion ? '-4%' : heroImageY }} className="hero-photo">
          <img loading="eager" fetchPriority="high" decoding="async"
            src={WEDDING_CONFIG.heroImage}
            alt={`${COUPLE_CONFIG.groom.shortName} & ${COUPLE_CONFIG.bride.shortName}`}
            className="h-full w-full object-cover object-[center_79%]" />
          <div className="hero-editorial-gradient absolute inset-0" />
        </motion.div>

        <motion.div style={{ opacity: reducedMotion ? 1 : heroOpacity }} className="hero-layout">
          <h1 className="sr-only">Lễ thành hôn {COUPLE_CONFIG.groom.fullName} & {COUPLE_CONFIG.bride.fullName}</h1>
          <Reveal delay={0.1} className="hero-person hero-person-groom">
            <span className="hero-eyebrow">{COUPLE_CONFIG.groom.role}</span>
            <p className="hero-name">{COUPLE_CONFIG.groom.shortName}</p>
            <span className="hero-rule" />
            <p className="hero-full-name">{COUPLE_CONFIG.groom.fullName}</p>
          </Reveal>
          <Reveal delay={0.2} className="hero-person hero-person-bride">
            <span className="hero-eyebrow">{COUPLE_CONFIG.bride.role}</span>
            <p className="hero-name">{COUPLE_CONFIG.bride.shortName}</p>
            <span className="hero-rule" />
            <p className="hero-full-name">{COUPLE_CONFIG.bride.fullName}</p>
          </Reveal>
          <Reveal delay={0.3} className="hero-date">
            <span className="hero-eyebrow">Lễ thành hôn</span>
            <div className="hero-date-number" aria-label={WEDDING_CONFIG.dateCompact}>
              {WEDDING_CONFIG.dateCompact.split('.')[0].split('–').map((day, index) => (
                <React.Fragment key={day}>
                  {index > 0 && <span className="hero-date-join" aria-hidden="true">&</span>}
                  <span className="hero-date-day">{day}</span>
                </React.Fragment>
              ))}
            </div>
            <p className="hero-date-month">THÁNG {WEDDING_CONFIG.dateCompact.split('.')[1]} <span aria-hidden="true">/</span> {WEDDING_CONFIG.dateCompact.split('.')[2]}</p>
            <p className="hero-full-name">{WEDDING_CONFIG.dayOfWeek}</p>
          </Reveal>
          <Reveal delay={0.4} className="hero-invitation">
            <span className="hero-eyebrow">Trân trọng kính mời</span>
            <p className="hero-invitation-title">Chung vui<br />cùng chúng mình</p>
            <button onClick={() => setIsEnvelopeOpen(true)} className="hero-primary-button">Mở thiệp mời <span aria-hidden="true">↗</span></button>
            <button onClick={() => setIsRsvpOpen(true)} className="hero-rsvp-button">Xác nhận tham dự <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" /></button>
          </Reveal>
        </motion.div>
        <button
          type="button"
          onClick={() => scrollTo('#countdown')}
          aria-label="Cuộn xuống xem thêm"
          className={`hero-scroll-hint${isScrollHintVisible ? '' : ' is-hidden'}`}
          aria-hidden={!isScrollHintVisible}
          tabIndex={isScrollHintVisible ? 0 : -1}
        >
          <ChevronDown size={17} strokeWidth={1.8} />
        </button>
      </section>

      <div id="countdown" className="bg-[#8B0000] text-white px-5 py-7 sm:py-9">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5 md:gap-12">
          <div className="text-center md:text-left md:max-w-sm">
            <span className="hero-eyebrow">Đếm từng khoảnh khắc</span>
            <p className="font-serif italic text-lg sm:text-xl text-white/80 mt-2">{WEDDING_CONFIG.romanticQuote}</p>
          </div>
          <div className="w-full max-w-md"><LuxuryCountdown /></div>
        </div>
      </div>


      <section id="couple" className="wedding-decorated-section py-20 sm:py-32 md:py-36 px-4 sm:px-8 max-w-6xl mx-auto">
        <WeddingDecoration kind="rings" side="right" />
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-20">
          <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#8B0000] block mb-2">
            THE COUPLE · VỀ CHÚNG MÌNH
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-[#8B0000] font-normal leading-tight">
            Cô Dâu <span className="font-script text-4xl sm:text-5xl md:text-6xl text-[#8B0000]">&</span> Chú Rể
          </h2>
          <div className="flex items-center justify-center gap-4 my-4 sm:my-5 text-[#8B0000]">
            <div className="h-[1px] w-12 sm:w-14 bg-[#8B0000]/50" />
            <Crown size={16} />
            <div className="h-[1px] w-12 sm:w-14 bg-[#8B0000]/50" />
          </div>
          <p className="text-[#79515C] text-sm sm:text-base md:text-lg leading-relaxed font-light">
            Hai nửa mảnh ghép hoàn hảo, tìm thấy sự đồng điệu trong tâm hồn và cùng nhau vẽ nên câu chuyện hạnh phúc dài lâu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 items-stretch">

          <Reveal delay={0}
            whileHover={{ y: -6 }}
            className="glass-luxury-light rounded-3xl p-6 sm:p-10 md:p-12 flex flex-col items-center text-center relative overflow-hidden"
          >
            <div className="absolute top-4 left-5 sm:top-6 sm:left-6 text-[9px] sm:text-[10px] font-bold tracking-[0.25em] text-[#8B0000] uppercase">
              {COUPLE_CONFIG.groom.badge}
            </div>

            <div className="w-56 h-80 xs:w-64 xs:h-96 sm:w-72 sm:h-[27rem] rounded-t-full rounded-b-2xl overflow-hidden shadow-2xl mb-6 sm:mb-8 gold-hairline relative">
              <img
                loading="lazy"
                decoding="async"
                src={COUPLE_CONFIG.groom.avatar}
                alt={COUPLE_CONFIG.groom.fullName}
                className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
              />
            </div>

            <span className="text-[10px] font-bold tracking-[0.3em] text-[#8B0000] uppercase mb-1">
              {COUPLE_CONFIG.groom.role}
            </span>
            <h3 className="min-h-[3.5rem] flex items-center justify-center font-serif text-2xl sm:text-3xl md:text-4xl text-[#8B0000] font-normal mb-2 sm:mb-3">
              {COUPLE_CONFIG.groom.fullName}
            </h3>
            <div className="min-h-24 text-sm leading-7 text-[#603E47] mb-5">
              <p className="text-[10px] uppercase tracking-widest font-bold text-[#8B0000] mb-1">Nhà trai</p>
              <p>{COUPLE_CONFIG.groom.parents.father}</p>
              <p>{COUPLE_CONFIG.groom.parents.mother}</p>
            </div>
            <p className="min-h-24 font-serif italic text-sm sm:text-base text-[#79515C] leading-relaxed mb-6 font-light max-w-sm">
              {COUPLE_CONFIG.groom.bio}
            </p>

            <div className="mt-auto pt-4 sm:pt-5 border-t border-[#8B0000] w-full flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-[#8B0000] font-medium">
              {COUPLE_CONFIG.groom.traits.map((trait, idx) => (
                <React.Fragment key={trait}>
                  {idx > 0 && <span>✦</span>}
                  <span>{trait}</span>
                </React.Fragment>
              ))}
            </div>
          </Reveal>


          <Reveal delay={0.2}
            whileHover={{ y: -6 }}
            className="glass-luxury-light rounded-3xl p-6 sm:p-10 md:p-12 flex flex-col items-center text-center relative overflow-hidden"
          >
            <div className="absolute top-4 left-5 sm:top-6 sm:left-6 text-[9px] sm:text-[10px] font-bold tracking-[0.25em] text-[#8B0000] uppercase">
              {COUPLE_CONFIG.bride.badge}
            </div>

            <div className="w-56 h-80 xs:w-64 xs:h-96 sm:w-72 sm:h-[27rem] rounded-t-full rounded-b-2xl overflow-hidden shadow-2xl mb-6 sm:mb-8 gold-hairline relative">
              <img
                loading="lazy"
                decoding="async"
                src={COUPLE_CONFIG.bride.avatar}
                alt={COUPLE_CONFIG.bride.fullName}
                className="w-full h-full object-cover object-[50%_16%] scale-[1.22] hover:scale-[1.26] transition-transform duration-700"
              />
            </div>

            <span className="text-[10px] font-bold tracking-[0.3em] text-[#8B0000] uppercase mb-1">
              {COUPLE_CONFIG.bride.role}
            </span>
            <h3 className="min-h-[3.5rem] flex items-center justify-center font-serif text-2xl sm:text-3xl md:text-4xl text-[#8B0000] font-normal mb-2 sm:mb-3">
              {COUPLE_CONFIG.bride.fullName}
            </h3>
            <div className="min-h-24 text-sm leading-7 text-[#603E47] mb-5">
              <p className="text-[10px] uppercase tracking-widest font-bold text-[#8B0000] mb-1">Nhà gái</p>
              <p>{COUPLE_CONFIG.bride.parents.father}</p>
              <p>{COUPLE_CONFIG.bride.parents.mother}</p>
            </div>
            <p className="min-h-24 font-serif italic text-sm sm:text-base text-[#79515C] leading-relaxed mb-6 font-light max-w-sm">
              {COUPLE_CONFIG.bride.bio}
            </p>

            <div className="mt-auto pt-4 sm:pt-5 border-t border-[#8B0000] w-full flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-[#8B0000] font-medium">
              {COUPLE_CONFIG.bride.traits.map((trait, idx) => (
                <React.Fragment key={trait}>
                  {idx > 0 && <span>✦</span>}
                  <span>{trait}</span>
                </React.Fragment>
              ))}
            </div>
          </Reveal>
        </div>
      </section>



      {false && <section id="story" className="wedding-decorated-section py-28 sm:py-36 bg-[#FFF1F4] relative">
        <WeddingDecoration kind="letter" side="left" />
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-24">
            <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#8B0000] block mb-2">
              CHAPTERS OF LOVE
            </span>
            <h2 className="font-serif text-4xl sm:text-6xl text-[#8B0000] font-normal">
              Chuyện Tình Chúng Mình
            </h2>
            <div className="flex items-center justify-center gap-4 my-5 text-[#8B0000]">
              <div className="h-[1px] w-14 bg-[#8B0000]/50" />
              <Compass size={16} />
              <div className="h-[1px] w-14 bg-[#8B0000]/50" />
            </div>
            <p className="text-[#79515C] text-base leading-relaxed font-light">
              Những chương hồi kỷ niệm được dệt nên từ những thấu hiểu, sẻ chia và tình yêu chân thành qua năm tháng.
            </p>
          </div>


          <div className="relative">

            <div className="absolute left-5 md:left-1/2 top-0 bottom-0 w-[1.5px] bg-[#8B0000]/20 -translate-x-1/2" />
            <div
              ref={storyProgressRef}
              className="absolute left-5 md:left-1/2 top-0 w-[2.5px] bg-gradient-to-b from-[#FFFFFF] via-[#8B0000] to-[#8B0000] -translate-x-1/2 shadow-[0_0_12px_rgba(139,0,0,0.75)] origin-top h-0 pointer-events-none rounded-full"
            />

            <div className="space-y-8 sm:space-y-14">
              {STORY_CONFIG.map((item, idx) => (
                <Reveal delay={idx * 0.08}
                  key={item.title}
                  className={`relative flex flex-col md:flex-row items-start md:items-center pl-10 md:pl-0 ${item.side === 'right' ? 'md:flex-row-reverse' : ''
                    }`}
                >
                  <div className="w-full md:w-1/2 px-0 md:px-5 text-left">
                    <div
                      className={`glass-luxury-light p-5 sm:p-6 rounded-2xl shadow-sm gold-hairline ${item.side === 'right' ? 'md:text-right' : 'md:text-left'
                        }`}
                    >
                      <div
                        className={`flex items-center gap-2.5 mb-2 ${item.side === 'right' ? 'md:justify-end' : 'justify-start'
                          }`}
                      >
                        <span className="text-[9px] font-bold tracking-[0.25em] text-[#8B0000] uppercase">
                          {item.roman}
                        </span>
                        <span className="text-xs text-[#8B0000] font-semibold">· {item.date}</span>
                      </div>
                      <h3 className="font-serif text-lg sm:text-xl text-[#8B0000] font-semibold leading-snug text-balance mb-3">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#79515C] leading-relaxed font-light">
                        {item.content}
                      </p>
                    </div>
                  </div>


                  <div className="absolute left-5 md:left-1/2 top-6 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 z-10 flex items-center justify-center">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#8B0000] text-[#8B0000] flex items-center justify-center shadow-md gold-hairline ring-4 ring-[#FFF1F4]">
                      <Crown size={12} />
                    </div>
                  </div>

                  <div className="hidden md:block w-1/2" />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>}


      <section id="event" className="wedding-decorated-section py-28 sm:py-36 px-5 sm:px-8 max-w-6xl mx-auto">
        <WeddingDecoration kind="glasses" side="right" />
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-24">
          <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#8B0000] block mb-2">
            WEDDING ITINERARY
          </span>
          <h2 className="font-serif text-4xl sm:text-6xl text-[#8B0000] font-normal">
            Lễ Cưới & Tiệc Mừng
          </h2>
          <div className="flex items-center justify-center gap-4 my-5 text-[#8B0000]">
            <div className="h-[1px] w-14 bg-[#8B0000]/50" />
            <Calendar size={16} />
            <div className="h-[1px] w-14 bg-[#8B0000]/50" />
          </div>
          <p className="text-[#79515C] text-base leading-relaxed font-light">
            Trân trọng gửi đến quý khách thời gian và địa điểm tổ chức các nghi thức trọng đại.
          </p>
        </div>

        <Reveal className="reception-feature mb-8">
          <div className="reception-feature-heading">
            <div>
              <span className="text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#8B0000]">{EVENTS_CONFIG.reception.subtitle}</span>
              <h3 className="reception-title">{EVENTS_CONFIG.reception.title}</h3>
              <p className="reception-couple">{COUPLE_CONFIG.groom.nickName} <span>&</span> {COUPLE_CONFIG.bride.nickName}</p>
              <p className="text-sm sm:text-base text-[#603E47] leading-7 mt-5 max-w-lg">{EVENTS_CONFIG.reception.description}</p>
            </div>
            <div className="reception-date-stamp">
              <Heart size={20} strokeWidth={1.2} className="mb-5" />
              <span className="text-[10px] tracking-[0.2em] font-semibold">{WEDDING_CONFIG.dayOfWeek}</span>
              <span className="font-serif text-6xl sm:text-7xl leading-none my-3">{WEDDING_CONFIG.day}</span>
              <span className="text-xs tracking-[0.2em]">THÁNG {WEDDING_CONFIG.dateCompact.split('.')[1]} · {WEDDING_CONFIG.dateCompact.split('.')[2]}</span>
            </div>
          </div>
          <div className="reception-details">
            <div>
              <h4 className="flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#8B0000] mb-6"><Clock size={17} /> Chương trình tiệc</h4>
              <ol className="reception-program">
                {EVENTS_CONFIG.reception.program.map((item, index) => {
                  const [time, ...description] = item.split(' — ');
                  return <li key={item} className="flex gap-4 sm:gap-6">
                    <span className="font-serif text-2xl text-[#8B0000] shrink-0 w-16">{time}</span>
                    <div className="pb-6"><span className="text-[9px] font-semibold uppercase tracking-widest text-[#79515C]">{String(index + 1).padStart(2, '0')}</span><p className="text-sm text-[#603E47] leading-6 mt-1">{description.join(' — ') || item}</p></div>
                  </li>;
                })}
              </ol>
            </div>
            <div className="reception-venue">
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#8B0000] mb-4"><MapPin size={17} /> Địa điểm tổ chức</h4>
                <p className="font-serif text-2xl sm:text-3xl text-[#8B0000] leading-snug">{EVENTS_CONFIG.reception.locationName}</p>
                <p className="text-sm text-[#603E47] leading-7 mt-3">{EVENTS_CONFIG.reception.venueDetails}</p>
              </div>
              <div className="flex flex-wrap gap-3 mt-6">
                <a href={EVENTS_CONFIG.reception.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#8B0000] text-white text-xs font-semibold hover:brightness-90"><Navigation size={15} /> Chỉ đường</a>
                <a href={EVENTS_CONFIG.reception.googleCalendarUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-[#8B0000] text-[#8B0000] text-xs font-semibold hover:bg-white"><Calendar size={15} /> Lưu vào lịch</a>
              </div>
            </div>
          </div>
        </Reveal>



        {false && <Reveal delay={0}
          className="glass-luxury-light rounded-3xl p-8 sm:p-12 gold-hairline max-w-3xl mx-auto text-center shadow-xl"
        >
          <span className="text-[10px] font-bold tracking-[0.35em] text-[#8B0000] uppercase block mb-1">
            DRESS CODE GỢI Ý
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl text-[#8B0000] font-normal mb-3">
            Bảng Màu Trang Phục Quý Phái
          </h3>
          <p className="text-sm text-[#79515C] mb-8 font-light max-w-lg mx-auto">
            Để khung hình kỷ niệm cùng cô dâu & chú rể thêm phần thanh lịch và hài hòa, kính mời quý khách tham khảo 4 gam màu gợi ý:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
            {DRESS_CODE_CONFIG.map((tone) => (
              <div key={tone.name} className="flex flex-col items-center gap-2 group">
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full shadow-lg ${tone.border} border-2 transform group-hover:scale-110 transition-transform`}
                  style={{ backgroundColor: tone.color }}
                />
                <span className="text-xs font-semibold text-[#8B0000]">{tone.name}</span>
                <span className="text-[10px] text-[#89636D] font-light">{tone.subtitle}</span>
              </div>
            ))}
          </div>
        </Reveal>}
      </section>


      <section id="gallery" className="wedding-decorated-section py-28 sm:py-36 bg-[#FFF1F4]">
        <WeddingDecoration kind="bouquet" side="left" />
        <div className="max-w-[90rem] mx-auto px-3 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-20">
            <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#8B0000] block mb-2">
              EXQUISITE GALLERY
            </span>
            <h2 className="font-serif text-4xl sm:text-6xl text-[#8B0000] font-normal">
              Khoảnh Khắc Ngọt Ngào
            </h2>
            <div className="flex items-center justify-center gap-4 my-5 text-[#8B0000]">
              <div className="h-[1px] w-14 bg-[#8B0000]/50" />
              <Crown size={16} />
              <div className="h-[1px] w-14 bg-[#8B0000]/50" />
            </div>
            <p className="text-[#79515C] text-base leading-relaxed font-light">
              Những thước phim tình yêu đong đầy cảm xúc, ghi dấu bước ngoặt trọng đại nhất của hai chúng mình.
            </p>
          </div>


          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 sm:gap-8 max-w-6xl mx-auto">
            <AnimatePresence initial={false} mode="popLayout">
              {galleryLayout.map(({ photo }, index) => (
                <motion.div
                  key={photo.src}
                  initial={{ opacity: 0, scale: 0.98 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ amount: 0.2, once: true }}
                  transition={{ duration: 0.3 }}
                  onClick={() => setActiveLightboxIndex(index)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Phóng to ảnh: ${photo.title}`}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setActiveLightboxIndex(index);
                    }
                  }}
                  className="group relative mb-6 sm:mb-8 break-inside-avoid rounded-2xl overflow-hidden shadow-xl bg-white p-2 gold-hairline cursor-zoom-in"
                >
                  <img loading="lazy" decoding="async" src={photo.src} alt={photo.title} className="block w-full h-auto rounded-xl object-contain" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 sm:p-6 text-white">
                    <h4 className="font-serif text-xl sm:text-2xl font-light mt-1 text-white">{photo.title}</h4>
                    <p className="text-xs text-white/80 line-clamp-2 mt-1 font-light">{photo.caption}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>


      <AnimatePresence>
        {activeLightboxIndex !== null && (
          <LuxuryLightbox
            photo={filteredPhotos[activeLightboxIndex]}
            currentIndex={activeLightboxIndex}
            total={filteredPhotos.length}
            onClose={() => setActiveLightboxIndex(null)}
            onPrev={() =>
              setActiveLightboxIndex((prev) =>
                prev === 0 ? filteredPhotos.length - 1 : prev - 1
              )
            }
            onNext={() =>
              setActiveLightboxIndex((prev) =>
                prev === filteredPhotos.length - 1 ? 0 : prev + 1
              )
            }
          />
        )}

      </AnimatePresence>


      <Guestbook />


      <section id="gift" className="wedding-decorated-section py-28 sm:py-36 bg-[#FFF1F4]">
        <WeddingDecoration kind="bouquet" side="right" />
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#8B0000] block mb-2">
              WEDDING GIFT
            </span>
            <h2 className="font-serif text-4xl sm:text-6xl text-[#8B0000] font-normal">
              Hộp Mừng Cưới
            </h2>
            <div className="flex items-center justify-center gap-4 my-5 text-[#8B0000]">
              <div className="h-[1px] w-14 bg-[#8B0000]/50" />
              <Crown size={16} />
              <div className="h-[1px] w-14 bg-[#8B0000]/50" />
            </div>
            <p className="text-[#603E47] text-base leading-relaxed font-normal">
              Sự hiện diện của quý khách là món quà quý giá nhất. Tuy nhiên, nếu quý khách ở xa hoặc mong muốn gửi gắm lời chúc mừng, xin vui lòng tham khảo thông tin mừng cưới dưới đây:
            </p>
          </div>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-md md:max-w-none mx-auto">
                <motion.div
                  key="groom-account"
                  initial={{ opacity: 0, scale: 0.98 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-luxury-dark text-white rounded-3xl p-8 sm:p-10 gold-hairline shadow-2xl text-center relative overflow-hidden pt-14 sm:pt-14"
                >
                  <div className="absolute top-4 right-6 text-[10px] font-bold tracking-widest text-[#FFDCE3] uppercase">
                    {GIFT_CONFIG.groom.bankName.toUpperCase()}
                  </div>

                  <span className="text-[9px] font-bold tracking-[0.3em] text-[#FFDCE3] uppercase block mb-1">
                    TÀI KHOẢN CHÚ RỂ
                  </span>
                  <h3 className="font-serif text-2xl font-light text-[#FFFFFF] mb-4">
                    {GIFT_CONFIG.groom.accountHolder}
                  </h3>


                  <div className="w-44 h-44 sm:w-52 sm:h-52 mx-auto bg-white p-3 rounded-2xl shadow-xl border-2 border-[#8B0000] mb-6 flex items-center justify-center">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={GIFT_CONFIG.groom.qrUrl}
                      alt="Mã QR Chú Rể"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="space-y-1.5 text-sm text-white/90 mb-6 font-normal">
                    <p>Ngân hàng: <strong>{GIFT_CONFIG.groom.bankName}</strong></p>
                    <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                      Số tài khoản: <strong className="font-mono text-base text-white tracking-wider">{GIFT_CONFIG.groom.accountNumber}</strong>
                    </p>
                    <p>Chủ tài khoản: <strong>{GIFT_CONFIG.groom.accountHolder}</strong></p>
                  </div>

                  <button
                    onClick={() => handleCopy(GIFT_CONFIG.groom.accountNumber, 'groom')}
                    className="w-full py-3.5 rounded-full bg-[#8B0000] hover:bg-[#8B0000] hover:brightness-90 text-white text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg transition-colors"
                  >
                    {copiedType === 'groom' ? <Check size={16} /> : <Copy size={16} />}
                    {copiedType === 'groom' ? 'Đã sao chép số tài khoản!' : 'Sao chép số tài khoản'}
                  </button>
                </motion.div>
                <motion.div
                  key="bride-account"
                  initial={{ opacity: 0, scale: 0.98 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-luxury-dark text-white rounded-3xl p-8 sm:p-10 gold-hairline shadow-2xl text-center relative overflow-hidden pt-14 sm:pt-14"
                >
                  <div className="absolute top-4 right-6 text-[10px] font-bold tracking-widest text-[#FFDCE3] uppercase">
                    {GIFT_CONFIG.bride.bankName}
                  </div>

                  <span className="text-[9px] font-bold tracking-[0.3em] text-[#FFDCE3] uppercase block mb-1">
                    TÀI KHOẢN CÔ DÂU
                  </span>
                  <h3 className="font-serif text-2xl font-light text-[#FFFFFF] mb-4">
                    {GIFT_CONFIG.bride.accountHolder}
                  </h3>


                  <div className="w-44 h-44 sm:w-52 sm:h-52 mx-auto bg-white p-3 rounded-2xl shadow-xl border-2 border-[#8B0000] mb-6 flex items-center justify-center">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={GIFT_CONFIG.bride.qrUrl}
                      alt="Mã QR Cô Dâu"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="space-y-1.5 text-sm text-white/90 mb-6 font-normal">
                    <p>Ngân hàng: <strong>{GIFT_CONFIG.bride.bankName}</strong></p>
                    <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                      Số tài khoản: <strong className="font-mono text-base text-white tracking-wider">{GIFT_CONFIG.bride.accountNumber}</strong>
                    </p>
                    <p>Chủ tài khoản: <strong>{GIFT_CONFIG.bride.accountHolder}</strong></p>
                  </div>

                  <button
                    onClick={() => handleCopy(GIFT_CONFIG.bride.accountNumber, 'bride')}
                    className="w-full py-3.5 rounded-full bg-[#8B0000] hover:bg-[#8B0000] hover:brightness-90 text-white text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg transition-colors"
                  >
                    {copiedType === 'bride' ? <Check size={16} /> : <Copy size={16} />}
                    {copiedType === 'bride' ? 'Đã sao chép số tài khoản!' : 'Sao chép số tài khoản'}
                  </button>
                </motion.div>
          </div>
        </div>
      </section>


      <section className="wedding-farewell">
        <div className="farewell-frame" aria-hidden="true" />
        <Reveal className="relative z-10 max-w-3xl mx-auto px-6 sm:px-10">
          <div className="flex items-center justify-center gap-5 mb-8 text-[#FFDCE3]">
            <span className="h-px w-14 bg-current opacity-40" />
            <WeddingMorphEmblem className="w-12 h-12" autoCycle={true} interval={3200} strokeWidth={3.4} showOuterRing={false} />
            <span className="h-px w-14 bg-current opacity-40" />
          </div>
          <p className="text-[10px] sm:text-xs font-semibold tracking-[0.25em] uppercase text-[#FFDCE3] mb-6">Một lời hẹn, một ngày chung đôi</p>
          <h2 className="farewell-title">Hẹn gặp bạn<br /><em>trong ngày trọng đại</em></h2>
          <p className="text-white/85 text-sm sm:text-base max-w-md mx-auto leading-7 mt-7">
            Sự hiện diện của bạn là niềm hạnh phúc của chúng mình.<br className="hidden sm:block" /> Cùng nâng ly và lưu giữ những khoảnh khắc thật đẹp nhé!
          </p>
          <div className="farewell-date">
            <span className="h-px w-8 sm:w-16 bg-white/30" />
            <span>{WEDDING_CONFIG.dateCompact}</span>
            <span className="h-px w-8 sm:w-16 bg-white/30" />
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            <button onClick={() => setIsRsvpOpen(true)} className="farewell-primary">Xác nhận tham dự <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" /></button>
            <button onClick={() => setIsEnvelopeOpen(true)} className="farewell-secondary">Xem thiệp mời <span aria-hidden="true">↗</span></button>
          </div>
          <p className="farewell-signature">{COUPLE_CONFIG.groom.nickName} <span>&</span> {COUPLE_CONFIG.bride.nickName}</p>
        </Reveal>
      </section>


      <footer className="wedding-footer">
        <div className="wedding-footer-ornament" aria-hidden="true">
          <span /><Heart size={16} strokeWidth={1.5} /><span />
        </div>
        <p className="wedding-footer-eyebrow">TỪ HAI CHÚNG MÌNH</p>
        <h2 className="wedding-footer-title">Cảm ơn vì đã ở đây</h2>
        <p className="wedding-footer-note">Từng lời chúc và tình cảm của bạn, chúng mình luôn trân quý.</p>
      </footer>


      <RoyalEnvelopeModal
        isOpen={isEnvelopeOpen}
        onExitComplete={() => { if (!isEnvelopeOpen) setIsEnvelopePresent(false); }}
        onClose={() => setIsEnvelopeOpen(false)}
        onOpenRsvp={() => setIsRsvpOpen(true)}
      />


      <RoyalRSVPModal isOpen={isRsvpOpen} onClose={() => setIsRsvpOpen(false)} />
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user" transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
    <App />
  </MotionConfig>
);
