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
import { Input, Label, ListBox, Select, TextArea, TextField } from '@heroui/react';
import './styles.css';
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

// Rich Web Audio Romantic Piano Synthesizer (Canon in D Chords)
class LuxuryAudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timer = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playPianoHarmonic(freq, time, duration = 2.8, gainLevel = 0.085) {
    if (!this.ctx) return;
    try {
      // Primary fundamental sine wave
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Subtle harmonic overtone for warm acoustic bell/piano timbre
      const overtone = this.ctx.createOscillator();
      const overtoneGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(gainLevel, time + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      overtoneGain.gain.setValueAtTime(0.0001, time);
      overtoneGain.gain.exponentialRampToValueAtTime(gainLevel * 0.28, time + 0.04);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, time + duration * 0.7);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      gain.connect(this.ctx.destination);
      overtoneGain.connect(this.ctx.destination);

      osc.start(time);
      overtone.start(time);
      osc.stop(time + duration);
      overtone.stop(time + duration);
    } catch (e) {
      console.warn(e);
    }
  }

  start() {
    this.init();
    this.isPlaying = true;
    // Pachelbel Canon Chord Progression (D - A - Bm - F#m - G - D - G - A)
    const melody = [
      [293.66, 369.99, 440.00, 587.33], // D maj
      [220.00, 329.63, 440.00, 554.37], // A maj
      [246.94, 369.99, 440.00, 493.88], // B min
      [185.00, 277.18, 369.99, 440.00], // F# min
      [196.00, 293.66, 392.00, 493.88], // G maj
      [293.66, 369.99, 440.00, 587.33], // D maj
      [196.00, 293.66, 392.00, 493.88], // G maj
      [220.00, 329.63, 440.00, 554.37], // A maj
    ];
    let chordIdx = 0;
    let arpeggioStep = 0;

    const playLoop = () => {
      if (!this.isPlaying || !this.ctx) return;
      const currentChord = melody[chordIdx];
      const noteFreq = currentChord[arpeggioStep % currentChord.length];
      const now = this.ctx.currentTime;

      this.playPianoHarmonic(noteFreq, now, 2.6, 0.08);

      arpeggioStep++;
      if (arpeggioStep % 4 === 0) {
        chordIdx = (chordIdx + 1) % melody.length;
      }

      this.timer = setTimeout(playLoop, 480);
    };

    playLoop();
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) clearTimeout(this.timer);
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }
}

const audioPlayer = new LuxuryAudioEngine();

// Floating Golden Stardust & Delicate Rose Shimmer
const GoldenStardust = memo(function GoldenStardust() {
  const reducedMotion = useReducedMotion();
  const particles = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      left: `${(i * 5.6 + 4) % 96}%`,
      delay: `${(i * 1.1) % 8}s`,
      duration: `${14 + (i % 5) * 3}s`,
      size: 10 + (i % 4) * 4,
      isStar: i % 3 === 0,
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
              fill="#D4AF37"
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

// Royal Countdown Timer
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
          className="relative overflow-hidden rounded-xl sm:rounded-2xl bg-white/10 backdrop-blur-md gold-hairline px-1 sm:px-2 py-3 sm:py-5 text-center shadow-xl group hover:border-[#D4AF37]/60 transition-colors"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/15 via-transparent to-transparent pointer-events-none" />
          <span className="font-serif text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-light tracking-tight text-white drop-shadow-md block">
            {String(u.value).padStart(2, '0')}
          </span>
          <span className="text-[8px] sm:text-[10px] font-semibold tracking-[0.2em] sm:tracking-[0.3em] text-[#D4AF37] uppercase mt-1 block">
            {u.label}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

// Royal Envelope Interactive Modal ("Mở Thiệp Mời Hoàng Gia")
function RoyalEnvelopeModal({ isOpen, onClose }) {
  const [isOpened, setIsOpened] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => setIsOpened(false), 350);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);


  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#0E1712]/85 flex items-center justify-center p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl bg-[#FAF8F5] rounded-3xl p-4 sm:p-8 md:p-12 shadow-2xl gold-hairline my-6 text-center overflow-hidden max-h-[92vh] overflow-y-auto"
          >
            <button
              onClick={onClose}
              aria-label="Đóng"
              className="absolute top-4 right-4 sm:top-5 sm:right-5 text-[#1A241D]/60 hover:text-[#1A241D] p-2 rounded-full hover:bg-black/5 transition-colors z-30"
            >
              <X size={20} />
            </button>

            <AnimatePresence mode="wait" initial={false}>
              {!isOpened ? (
                /* Envelope Sealed View */
                <motion.div key="sealed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -8 }} className="py-4 sm:py-6 flex flex-col items-center">
                  <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.3em] sm:tracking-[0.35em] text-[#D4AF37] uppercase block mb-2 sm:mb-3">
                    ROYAL WEDDING INVITATION
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#0E1712] font-normal mb-2">
                    Thiệp Mời Thành Hôn
                  </h3>
                  <p className="text-xs sm:text-sm text-[#556358] max-w-md mx-auto mb-8 sm:mb-10 font-light px-2">
                    Chạm vào con dấu sáp hoàng gia để mở bức thư mời trang trọng từ Minh & An.
                  </p>

                  {/* Wax Seal Click Trigger */}
                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setIsOpened(true)}
                    className="wax-seal-emblem w-24 h-24 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center cursor-pointer shadow-2xl relative group my-3 sm:my-4"
                  >
                    <Crown size={20} className="text-[#F3E0B5] mb-1" />
                    <span className="font-serif text-xl sm:text-2xl font-bold tracking-wider text-[#FAF8F5]">
                      {COUPLE_CONFIG.groom.nickName[0]} ✦ {COUPLE_CONFIG.bride.nickName[0]}
                    </span>
                    <span className="text-[7px] sm:text-[8px] tracking-[0.25em] text-[#E7CE9B] uppercase mt-0.5">
                      {WEDDING_CONFIG.dateCompact}
                    </span>
                    <div className="absolute inset-0 rounded-full border border-[#D4AF37]/50 animate-ping opacity-25 pointer-events-none" />
                  </motion.button>

                  <span className="mt-6 sm:mt-8 text-xs font-semibold tracking-widest text-[#742636] uppercase flex items-center gap-2">
                    <Sparkles size={14} /> Chạm để mở thiệp mời <Sparkles size={14} />
                  </span>
                </motion.div>
              ) : (
                /* Unsealed Golden Card View */
                <motion.div
                  key="opened"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  className="py-2 sm:py-4"
                >
                  <div className="border-2 border-[#D4AF37]/40 p-4 sm:p-7 md:p-10 rounded-2xl bg-white/90 shadow-inner relative">
                    {/* Corner Decorative Ornaments */}
                    <div className="absolute top-2 left-2 text-[#D4AF37]/60 text-sm sm:text-lg">✦</div>
                    <div className="absolute top-2 right-2 text-[#D4AF37]/60 text-sm sm:text-lg">✦</div>
                    <div className="absolute bottom-2 left-2 text-[#D4AF37]/60 text-sm sm:text-lg">✦</div>
                    <div className="absolute bottom-2 right-2 text-[#D4AF37]/60 text-sm sm:text-lg">✦</div>

                    <span className="text-[9px] sm:text-[10px] font-bold tracking-[0.3em] sm:tracking-[0.35em] text-[#742636] uppercase block mb-2 sm:mb-3">
                      TRÂN TRỌNG KÍNH MỜI
                    </span>
                    <h2 className="font-serif text-2xl xs:text-3xl sm:text-4xl md:text-5xl text-[#0E1712] font-normal leading-tight">
                      {COUPLE_CONFIG.groom.fullName}<br />
                      <span className="font-script text-3xl sm:text-4xl md:text-5xl text-[#D4AF37]">&</span><br />
                      {COUPLE_CONFIG.bride.fullName}
                    </h2>

                    <div className="my-4 sm:my-6 flex items-center justify-center gap-4 text-[#D4AF37]">
                      <div className="h-[1px] w-12 bg-[#D4AF37]/60" />
                      <Heart size={16} fill="currentColor" />
                      <div className="h-[1px] w-12 bg-[#D4AF37]/60" />
                    </div>

                    <p className="font-serif italic text-sm sm:text-base md:text-lg text-[#334237] leading-relaxed max-w-md mx-auto mb-5 sm:mb-6 px-1">
                      {WEDDING_CONFIG.invitationMessage}
                    </p>

                    <div className="bg-[#FAF8F5] p-4 rounded-xl gold-hairline-subtle text-left space-y-2 text-xs sm:text-sm text-[#334237] mb-6">
                      <p><strong>Thời gian:</strong> {EVENTS_CONFIG.reception.time}</p>
                      <p><strong>Địa điểm:</strong> {EVENTS_CONFIG.reception.locationName}</p>
                      <p><strong>Địa chỉ:</strong> {EVENTS_CONFIG.reception.address}</p>
                    </div>

                    <button
                      onClick={onClose}
                      className="px-8 py-3 bg-[#742636] hover:bg-[#4E121E] text-white rounded-full text-xs font-semibold tracking-widest uppercase transition-colors shadow-lg"
                    >
                      Khám Phá Chi Tiết Website
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Lightbox Component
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
        className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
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
            <span className="text-[10px] font-semibold tracking-[0.3em] text-[#D4AF37] uppercase">
              KHOẢNH KHẮC {String(currentIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <h4 className="font-serif text-xl sm:text-2xl font-light mt-1 text-[#FAF8F5]">{photo.title}</h4>
            <p className="text-xs text-white/70 mt-1 font-light max-w-lg mx-auto">{photo.caption}</p>

            {/* Mobile Touch Navigation Buttons */}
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

// RSVP Modal
function RoyalRSVPModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    attending: 'yes',
    side: 'both',
    guests: '1',
    diet: 'regular',
    songRequest: '',
    message: '',
  });
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const guests = Number(formData.guests);
    if (formData.attending === 'yes' && (!Number.isInteger(guests) || guests < 1 || guests > 5)) {
      setErrorMessage('Vui lòng nhập số lượng từ 1 đến 5 người.');
      return;
    }
    setIsLoading(true);
    setErrorMessage('');

    try {
      const payload = {
        name: formData.name,
        phone: formData.phone,
        attending: formData.attending,
        side: formData.side,
        guests: formData.guests,
        diet: formData.diet,
        songRequest: formData.songRequest,
        message: formData.message,
      };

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
            : `Máy chủ phản hồi mã lỗi HTTP ${response.status}. Vui lòng thử lại!`
        );
      }

      setIsSuccess(true);
    } catch (err) {
      console.error('Error submitting RSVP:', err);
      setErrorMessage(
        err.message || 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại kết nối mạng!'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setErrorMessage('');
    onClose();
  };


  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#0E1712]/80 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 25 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl bg-[#FAF8F5] rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl gold-hairline my-6 overflow-hidden max-h-[92vh] overflow-y-auto"
          >
            <button
              aria-label="Đóng"
              onClick={onClose}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 text-[#1A241D]/60 hover:text-[#1A241D] p-2 rounded-full hover:bg-black/5 transition-colors"
            >
              <X size={20} />
            </button>

            {isSuccess ? (
              <div className="py-10 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  className="w-20 h-20 bg-[#4E121E] text-[#D4AF37] rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl border border-[#D4AF37]/40"
                >
                  <Check size={36} />
                </motion.div>
                <span className="text-[10px] font-bold tracking-[0.3em] text-[#D4AF37] uppercase block mb-2">
                  HỒI ÂM HOÀN TẤT
                </span>
                <h3 className="font-serif text-3xl sm:text-4xl text-[#0E1712] mb-3 font-normal">
                  Trân Trọng Cảm Ơn Quý Khách!
                </h3>
                <p className="text-[#556358] text-sm leading-relaxed max-w-md mx-auto mb-8 font-light">
                  Phản hồi của quý khách đã được lưu lại trang trọng. Chúng mình rất mong chờ được đón tiếp quý khách tại tiệc mừng!
                </p>
                <button
                  onClick={handleReset}
                  className="px-8 py-3.5 bg-[#0E1712] hover:bg-[#1A241D] text-white rounded-full text-xs font-semibold tracking-widest uppercase transition-colors shadow-md"
                >
                  Đóng thông báo
                </button>
              </div>
            ) : (
              <div>
                <div className="text-center mb-7">
                  <span className="text-[10px] font-bold tracking-[0.35em] text-[#D4AF37] uppercase block mb-1.5">
                    R.S.V.P · XÁC NHẬN THAM DỰ
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl text-[#0E1712] font-normal">
                    Hẹn Gặp Quý Khách
                  </h3>
                  <p className="text-xs text-[#677469] mt-2 font-light">
                    {RSVP_CONFIG.note}
                  </p>
                </div>

                {/* Thông báo nếu API lỗi */}
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-[#742636]/10 border border-[#742636]/30 text-left flex items-start gap-3 shadow-sm"
                  >
                    <div className="p-1.5 rounded-full bg-[#742636]/15 text-[#742636] shrink-0 mt-0.5">
                      <AlertCircle size={18} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#742636]">
                        Không thể gửi xác nhận
                      </h4>
                      <p className="text-xs text-[#556358] mt-1 font-light leading-relaxed">
                        {errorMessage}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setErrorMessage('')}
                      className="text-[#742636]/60 hover:text-[#742636] p-1 rounded-full hover:bg-black/5 transition-colors"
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select value={formData.diet}
                      onChange={(value) => setFormData({ ...formData, diet: value })} className="wedding-field w-full min-w-0" aria-label="Sở thích ẩm thực">
                      <Label className="wedding-label">Sở thích ẩm thực</Label>
                      <Select.Trigger className="wedding-control"><Select.Value /><Select.Indicator /></Select.Trigger>
                      <Select.Popover className="wedding-select-popover"><ListBox><ListBox.Item id="regular" textValue="Thực đơn tiệc tiêu chuẩn">Thực đơn tiệc tiêu chuẩn</ListBox.Item>
                        <ListBox.Item id="vegetarian" textValue="Món chay thanh tịnh">Món chay thanh tịnh</ListBox.Item>
                        <ListBox.Item id="allergy" textValue="Có yêu cầu dị ứng thực phẩm">Có yêu cầu dị ứng thực phẩm</ListBox.Item></ListBox></Select.Popover>
                    </Select>

                    <TextField value={formData.songRequest} onChange={(value) => setFormData({ ...formData, songRequest: value })} className="wedding-field min-w-0">
                      <Label className="wedding-label">Gợi ý bài hát yêu thích</Label>
                      <Input type="text"
                        placeholder="Bài hát bạn muốn nghe tại tiệc..." className="wedding-control" />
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
                    className="w-full mt-3 py-3.5 px-6 rounded-xl bg-[#742636] hover:bg-[#4E121E] text-white font-semibold text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg transition-colors disabled:opacity-75 cursor-pointer disabled:cursor-not-allowed"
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const Guestbook = memo(function Guestbook() {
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

      setWishSuccessMessage('Cảm ơn quý khách! Lời chúc phúc đã được gửi thành công.');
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
    <section id="wishes" className="py-28 sm:py-36 px-5 sm:px-8 max-w-5xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#D4AF37] block mb-2">
          ROYAL GUESTBOOK
        </span>
        <h2 className="font-serif text-4xl sm:text-6xl text-[#0E1712] font-normal">
          Sổ Lưu Bút Hoàng Gia
        </h2>
        <div className="flex items-center justify-center gap-4 my-5 text-[#D4AF37]">
          <div className="h-[1px] w-14 bg-[#D4AF37]/50" />
          <Heart size={16} fill="currentColor" />
          <div className="h-[1px] w-14 bg-[#D4AF37]/50" />
        </div>
        <p className="text-[#556358] text-base leading-relaxed font-light">
          Mỗi lời chúc phúc từ quý khách là món quà vô giá, tiếp thêm yêu thương cho hành trình trăm năm của đôi bạn trẻ.
        </p>
      </div>

      {/* Input Form */}
      <div className="glass-luxury-light rounded-3xl p-6 sm:p-10 gold-hairline shadow-2xl">
        {/* Thông báo lỗi nếu API thất bại */}
        {wishErrorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-[#742636]/10 border border-[#742636]/30 text-left flex items-start gap-3 shadow-sm"
          >
            <div className="p-1.5 rounded-full bg-[#742636]/15 text-[#742636] shrink-0 mt-0.5">
              <AlertCircle size={18} />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#742636]">
                Không thể gửi lời chúc phúc
              </h4>
              <p className="text-xs text-[#556358] mt-1 font-light leading-relaxed">
                {wishErrorMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWishErrorMessage('')}
              className="text-[#742636]/60 hover:text-[#742636] p-1 rounded-full hover:bg-black/5 transition-colors"
              title="Đóng thông báo"
            >
              <X size={16} />
            </button>
          </motion.div>
        )}

        {/* Thông báo thành công */}
        {wishSuccessMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-[#132219]/10 border border-[#132219]/30 text-left flex items-start gap-3 shadow-sm"
          >
            <div className="p-1.5 rounded-full bg-[#132219]/15 text-[#132219] shrink-0 mt-0.5">
              <Check size={18} />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#132219]">
                Gửi Thành Công
              </h4>
              <p className="text-xs text-[#556358] mt-1 font-light leading-relaxed">
                {wishSuccessMessage}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWishSuccessMessage('')}
              className="text-[#132219]/60 hover:text-[#132219] p-1 rounded-full hover:bg-black/5 transition-colors"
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

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#677469]">Biểu tượng:</span>
              {['🥂', '💖', '💐', '💍', '🎉', '👑'].map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedEmoji(emoji)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-base transition-colors ${selectedEmoji === emoji
                      ? 'bg-[#742636] text-white scale-110 shadow-sm'
                      : 'bg-white hover:bg-[#FAF8F5] gold-hairline-subtle'
                    }`}
                >
                  {emoji}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isWishLoading}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#742636] hover:bg-[#4E121E] text-white text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg transition-colors disabled:opacity-70 cursor-pointer disabled:cursor-not-allowed"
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
    </section>
  );
});

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isRsvpOpen, setIsRsvpOpen] = useState(false);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [activeLightboxIndex, setActiveLightboxIndex] = useState(null);
  const [copiedType, setCopiedType] = useState('');
  const [activeGiftTab, setActiveGiftTab] = useState('groom');
  const [selectedGalleryTab, setSelectedGalleryTab] = useState('all');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const hasOverlay = isRsvpOpen || isEnvelopeOpen || activeLightboxIndex !== null;
  useEffect(() => {
    if (!hasOverlay) return;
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
    };
  }, [hasOverlay]);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const reducedMotion = useReducedMotion();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 32, mass: 0.4 });
  const heroImageY = useTransform(smoothProgress, [0, 1], ['0%', '16%']);
  const heroContentY = useTransform(smoothProgress, [0, 1], ['0%', '22%']);
  const heroOpacity = useTransform(smoothProgress, [0, 0.75], [1, 0]);

  // Gallery Photos
  const galleryPhotos = GALLERY_CONFIG.photos;

  const filteredPhotos = useMemo(() => {
    if (selectedGalleryTab === 'all') return galleryPhotos;
    return galleryPhotos.filter((p) => p.category === selectedGalleryTab);
  }, [selectedGalleryTab, galleryPhotos]);

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(''), 2500);
  };

  const handleToggleAudio = () => {
    const state = audioPlayer.toggle();
    setIsAudioPlaying(state);
  };

  const scrollTo = (id) => {
    const el = document.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
    setIsMenuOpen(false);
  };

  return (
    <div className="relative min-h-screen bg-[#FAF8F5] text-[#1A241D]">
      {/* Floating Golden Stardust */}
      <GoldenStardust />

      {/* Floating Luxury Audio & RSVP Pill */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2.5">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleToggleAudio}
          className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-full shadow-2xl backdrop-blur-md gold-hairline transition-colors text-xs font-semibold tracking-wider whitespace-nowrap ${isAudioPlaying
              ? 'bg-[#0E1712] text-[#D4AF37] border-[#D4AF37]/50 shadow-[0_8px_30px_rgba(212,175,55,0.25)]'
              : 'bg-white/95 text-[#1A241D]'
            }`}
          title={isAudioPlaying ? 'Dừng phát nhạc' : `Phát nhạc lãng mạn (${MUSIC_CONFIG.title})`}
        >
          {isAudioPlaying ? (
            <>
              <div className="relative w-4 h-4 flex items-center justify-center">
                <Music2 size={15} className="spin-slow text-[#D4AF37]" />
              </div>
              <span className="hidden sm:inline">{MUSIC_CONFIG.title}</span>
            </>
          ) : (
            <>
              <VolumeX size={15} className="text-[#677469]" />
              <span className="hidden sm:inline text-[#677469]">Bật nhạc</span>
            </>
          )}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsRsvpOpen(true)}
          className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-[#0E1712] hover:bg-[#1A241D] text-white text-xs font-semibold tracking-widest uppercase shadow-xl gold-hairline flex items-center gap-2 whitespace-nowrap"
        >
          <Heart size={14} fill="currentColor" className="text-[#D4AF37]" />
          <span>Hồi Âm</span>
        </motion.button>
      </div>

      {/* Floating Island Capsule Header */}
      <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-3 sm:pt-5 pointer-events-none transition-colors duration-500">
        <div
          className={`pointer-events-auto max-w-6xl mx-auto rounded-full px-4 sm:px-6 py-2 sm:py-2.5 flex items-center justify-between transition-colors duration-500 shadow-2xl ${isScrolled
              ? 'bg-[#0E1712]/90 backdrop-blur-2xl border border-[#D4AF37]/35 text-white shadow-[0_15px_35px_rgba(0,0,0,0.45)]'
              : 'bg-black/35 backdrop-blur-xl border border-white/20 text-white shadow-[0_10px_30px_rgba(0,0,0,0.3)]'
            }`}
        >
          {/* Logo */}
          <button
            onClick={() => scrollTo('#home')}
            className="flex items-center gap-2 text-left group shrink-0 whitespace-nowrap"
          >
            <div className="w-8 h-8 rounded-full border border-[#D4AF37]/60 bg-gradient-to-br from-[#742636] to-[#46141e] flex items-center justify-center text-[#F3E0B5] text-xs shadow-md group-hover:scale-105 transition-transform">
              ✦
            </div>
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-serif text-lg sm:text-xl font-light tracking-[0.22em] text-white whitespace-nowrap">
                {COUPLE_CONFIG.groom.nickName} <span className="font-script text-xl text-[#D4AF37] font-normal">&</span> {COUPLE_CONFIG.bride.nickName}
              </span>
              <span className="hidden sm:inline-block text-[9px] tracking-[0.25em] text-[#D4AF37]/90 font-light whitespace-nowrap">
                · {WEDDING_CONFIG.timeCompact}
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-4 2xl:gap-7 shrink-0">
            {NAV_CONFIG.map(({ href, label }) => (
              <button
                key={href}
                onClick={() => scrollTo(href)}
                className="text-xs font-medium tracking-[0.14em] text-white/80 hover:text-[#D4AF37] transition-colors relative py-1 group whitespace-nowrap shrink-0"
              >
                {label}
                <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-[#D4AF37] transition-colors duration-300 group-hover:w-full" />
              </button>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
            <button
              onClick={() => setIsEnvelopeOpen(true)}
              className="px-4 sm:px-5 py-2 rounded-full bg-[#D4AF37] hover:bg-[#F3E0B5] text-[#0E1712] text-[11px] font-bold tracking-widest uppercase transition-colors shadow-md flex items-center gap-1.5 hover:scale-105 whitespace-nowrap shrink-0"
            >
              <Mail size={13} />
              <span>Mở Thiệp</span>
            </button>

            <button
              onClick={() => setIsRsvpOpen(true)}
              className="hidden xl:inline-flex px-4 py-2 rounded-full border border-white/30 hover:border-[#D4AF37] text-white hover:text-[#D4AF37] text-[11px] font-semibold tracking-widest uppercase transition-colors backdrop-blur-sm whitespace-nowrap shrink-0"
            >
              Hồi Âm
            </button>

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-full hover:bg-white/10 text-white xl:hidden transition-colors shrink-0"
              aria-label="Menu"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drop Drawer */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              className="pointer-events-auto xl:hidden max-w-sm mx-auto mt-2 bg-[#0E1712]/95 backdrop-blur-2xl border border-[#D4AF37]/35 rounded-2xl p-5 shadow-2xl text-white"
            >
              <div className="flex flex-col gap-2.5">
                {NAV_CONFIG.map(({ href, mobileLabel }) => (
                  <button
                    key={href}
                    onClick={() => scrollTo(href)}
                    className="text-left text-xs font-medium tracking-widest uppercase text-white/85 hover:text-[#D4AF37] py-2 border-b border-white/10"
                  >
                    {mobileLabel}
                  </button>
                ))}

                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsEnvelopeOpen(true);
                  }}
                  className="mt-2 w-full py-2.5 bg-[#D4AF37] text-[#0E1712] rounded-xl text-xs font-bold tracking-widest uppercase text-center"
                >
                  Mở Phong Bì Thiệp Mời
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 1. HERO SECTION — VOGUE WEDDINGS EDITORIAL */}
      <section
        ref={heroRef}
        id="home"
        className="relative min-h-[100svh] flex items-center justify-center overflow-hidden pt-20"
      >
        {/* Parallax Hero Background */}
        <motion.div
          style={{ y: reducedMotion ? 0 : heroImageY }}
          className="absolute inset-0 -top-[12%] h-[124%] w-full"
        >
          <img
            loading="eager"
            fetchPriority="high"
            decoding="async"
            src={WEDDING_CONFIG.heroImage}
            alt={`${COUPLE_CONFIG.groom.shortName} & ${COUPLE_CONFIG.bride.shortName}`}
            className="w-full h-full object-cover object-center filter brightness-[0.82]"
          />
          <div className="hero-editorial-gradient absolute inset-0" />
        </motion.div>

        {/* Editorial Cover Content */}
        <motion.div
          style={{ y: reducedMotion ? 0 : heroContentY, opacity: reducedMotion ? 1 : heroOpacity }}
          className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center text-white flex flex-col items-center w-full"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-1.5 sm:py-2 rounded-full bg-white/10 backdrop-blur-md gold-hairline text-[9px] sm:text-[10px] font-bold tracking-[0.22em] sm:tracking-[0.35em] uppercase text-[#F3E0B5] mb-5 sm:mb-6 shadow-xl"
          >
            <Crown size={13} className="text-[#D4AF37]" />
            {WEDDING_CONFIG.editionBadge}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="font-serif text-4xl xs:text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-white font-normal drop-shadow-lg leading-[1.05] sm:leading-[0.95] my-3 sm:my-4"
          >
            {COUPLE_CONFIG.groom.shortName} <span className="font-script text-4xl xs:text-5xl sm:text-7xl md:text-8xl text-[#D4AF37]">&</span> {COUPLE_CONFIG.bride.shortName}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="font-serif italic text-sm sm:text-xl md:text-2xl text-[#FAF8F5]/90 tracking-wide max-w-xl mx-auto mt-1 sm:mt-2 mb-6 sm:mb-8 font-light px-2"
          >
            {WEDDING_CONFIG.romanticQuote}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex items-center justify-center gap-2.5 sm:gap-6 border-y border-[#D4AF37]/50 py-2.5 sm:py-3.5 px-3 sm:px-8 mb-8 sm:mb-10 text-white w-full max-w-md mx-auto"
          >
            <span className="font-serif text-lg sm:text-3xl font-light">{WEDDING_CONFIG.day}</span>
            <span className="text-[8px] sm:text-xs tracking-[0.2em] sm:tracking-[0.4em] font-semibold uppercase text-[#D4AF37] whitespace-nowrap">
              {WEDDING_CONFIG.monthYear}
            </span>
            <span className="font-serif text-lg sm:text-3xl font-light whitespace-nowrap">{WEDDING_CONFIG.dayOfWeek}</span>
          </motion.div>

          {/* Luxury Countdown */}
          <div className="w-full">
            <LuxuryCountdown />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="mt-8 sm:mt-10 flex flex-col xs:flex-row items-center justify-center gap-3 sm:gap-4 w-full px-4"
          >
            <button
              onClick={() => setIsEnvelopeOpen(true)}
              className="w-full xs:w-auto px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-[#D4AF37] hover:bg-[#C5A059] text-[#0E1712] text-xs font-bold tracking-widest uppercase shadow-2xl transition-colors hover:scale-105 text-center"
            >
              Mở Phong Bì Thiệp Mời
            </button>

            <button
              onClick={() => setIsRsvpOpen(true)}
              className="w-full xs:w-auto px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold tracking-widest uppercase backdrop-blur-md gold-hairline transition-colors hover:scale-105 text-center"
            >
              Xác Nhận Tham Dự (RSVP)
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* 2. COUPLE SECTION — HAUTE COUTURE ARCH FRAMES */}
      <section id="couple" className="py-20 sm:py-32 md:py-36 px-4 sm:px-8 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-20">
          <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#D4AF37] block mb-2">
            THE COUPLE · VỀ CHÚNG MÌNH
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl text-[#0E1712] font-normal leading-tight">
            Cô Dâu <span className="font-script text-4xl sm:text-5xl md:text-6xl text-[#742636]">&</span> Chú Rể
          </h2>
          <div className="flex items-center justify-center gap-4 my-4 sm:my-5 text-[#D4AF37]">
            <div className="h-[1px] w-12 sm:w-14 bg-[#D4AF37]/50" />
            <Crown size={16} />
            <div className="h-[1px] w-12 sm:w-14 bg-[#D4AF37]/50" />
          </div>
          <p className="text-[#556358] text-sm sm:text-base md:text-lg leading-relaxed font-light">
            Hai nửa mảnh ghép hoàn hảo, tìm thấy sự đồng điệu trong tâm hồn và cùng nhau vẽ nên câu chuyện hạnh phúc dài lâu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 items-stretch">
          {/* Groom Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8 }}
            whileHover={{ y: -6 }}
            className="glass-luxury-light rounded-3xl p-6 sm:p-10 md:p-12 flex flex-col items-center text-center relative overflow-hidden"
          >
            <div className="absolute top-4 left-5 sm:top-6 sm:left-6 text-[9px] sm:text-[10px] font-bold tracking-[0.25em] text-[#D4AF37] uppercase">
              {COUPLE_CONFIG.groom.badge}
            </div>

            <div className="w-48 h-64 xs:w-56 xs:h-72 sm:w-64 sm:h-84 rounded-t-full rounded-b-2xl overflow-hidden shadow-2xl mb-6 sm:mb-8 gold-hairline relative">
              <img
                loading="lazy"
                decoding="async"
                src={COUPLE_CONFIG.groom.avatar}
                alt={COUPLE_CONFIG.groom.fullName}
                className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
              />
            </div>

            <span className="text-[10px] font-bold tracking-[0.3em] text-[#742636] uppercase mb-1">
              {COUPLE_CONFIG.groom.role}
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#0E1712] font-normal mb-2 sm:mb-3">
              {COUPLE_CONFIG.groom.fullName}
            </h3>
            <p className="font-serif italic text-sm sm:text-base text-[#4D5A50] leading-relaxed mb-6 font-light max-w-sm">
              {COUPLE_CONFIG.groom.bio}
            </p>

            <div className="mt-auto pt-4 sm:pt-5 border-t border-[#D4AF37]/30 w-full flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-[#742636] font-medium">
              {COUPLE_CONFIG.groom.traits.map((trait, idx) => (
                <React.Fragment key={trait}>
                  {idx > 0 && <span>✦</span>}
                  <span>{trait}</span>
                </React.Fragment>
              ))}
            </div>
          </motion.div>

          {/* Bride Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            whileHover={{ y: -6 }}
            className="glass-luxury-light rounded-3xl p-6 sm:p-10 md:p-12 flex flex-col items-center text-center relative overflow-hidden"
          >
            <div className="absolute top-4 left-5 sm:top-6 sm:left-6 text-[9px] sm:text-[10px] font-bold tracking-[0.25em] text-[#D4AF37] uppercase">
              {COUPLE_CONFIG.bride.badge}
            </div>

            <div className="w-48 h-64 xs:w-56 xs:h-72 sm:w-64 sm:h-84 rounded-t-full rounded-b-2xl overflow-hidden shadow-2xl mb-6 sm:mb-8 gold-hairline relative">
              <img
                loading="lazy"
                decoding="async"
                src={COUPLE_CONFIG.bride.avatar}
                alt={COUPLE_CONFIG.bride.fullName}
                className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
              />
            </div>

            <span className="text-[10px] font-bold tracking-[0.3em] text-[#742636] uppercase mb-1">
              {COUPLE_CONFIG.bride.role}
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-[#0E1712] font-normal mb-2 sm:mb-3">
              {COUPLE_CONFIG.bride.fullName}
            </h3>
            <p className="font-serif italic text-sm sm:text-base text-[#4D5A50] leading-relaxed mb-6 font-light max-w-sm">
              {COUPLE_CONFIG.bride.bio}
            </p>

            <div className="mt-auto pt-4 sm:pt-5 border-t border-[#D4AF37]/30 w-full flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-[#742636] font-medium">
              {COUPLE_CONFIG.bride.traits.map((trait, idx) => (
                <React.Fragment key={trait}>
                  {idx > 0 && <span>✦</span>}
                  <span>{trait}</span>
                </React.Fragment>
              ))}
            </div>
          </motion.div>
        </div>
      </section>


      {/* 3. LOVE STORY CHRONICLE */}
      <section id="story" className="py-28 sm:py-36 bg-[#F4EFE6] relative">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-24">
            <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#D4AF37] block mb-2">
              CHAPTERS OF LOVE
            </span>
            <h2 className="font-serif text-4xl sm:text-6xl text-[#0E1712] font-normal">
              Chuyện Tình Chúng Mình
            </h2>
            <div className="flex items-center justify-center gap-4 my-5 text-[#D4AF37]">
              <div className="h-[1px] w-14 bg-[#D4AF37]/50" />
              <Compass size={16} />
              <div className="h-[1px] w-14 bg-[#D4AF37]/50" />
            </div>
            <p className="text-[#556358] text-base leading-relaxed font-light">
              Những chương hồi kỷ niệm được dệt nên từ những thấu hiểu, sẻ chia và tình yêu chân thành qua năm tháng.
            </p>
          </div>

          {/* Timeline Nodes */}
          <div className="relative">
            {/* Responsive Spine Line: left-5 on mobile, center on md */}
            <div className="absolute left-5 md:left-1/2 top-0 bottom-0 w-[1px] bg-[#D4AF37]/50 -translate-x-1/2" />

            <div className="space-y-8 sm:space-y-14">
              {STORY_CONFIG.map((item, idx) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.7, delay: idx * 0.08 }}
                  className={`relative flex flex-col md:flex-row items-start md:items-center pl-10 md:pl-0 ${item.side === 'right' ? 'md:flex-row-reverse' : ''
                    }`}
                >
                  <div className="w-full md:w-1/2 px-0 md:px-8 text-left">
                    <div
                      className={`glass-luxury-light p-5 sm:p-8 rounded-2xl shadow-sm gold-hairline ${item.side === 'right' ? 'md:text-right' : 'md:text-left'
                        }`}
                    >
                      <div
                        className={`flex items-center gap-2.5 mb-2 ${item.side === 'right' ? 'md:justify-end' : 'justify-start'
                          }`}
                      >
                        <span className="text-[9px] font-bold tracking-[0.25em] text-[#D4AF37] uppercase">
                          {item.roman}
                        </span>
                        <span className="text-xs text-[#742636] font-semibold">· {item.date}</span>
                      </div>
                      <h3 className="font-serif text-xl sm:text-2xl text-[#0E1712] font-semibold mb-2">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#556358] leading-relaxed font-light">
                        {item.content}
                      </p>
                    </div>
                  </div>

                  {/* Marker point on the spine line */}
                  <div className="absolute left-5 md:left-1/2 top-6 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 z-10 flex items-center justify-center">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#0E1712] text-[#D4AF37] flex items-center justify-center shadow-md gold-hairline ring-4 ring-[#F4EFE6]">
                      <Crown size={12} />
                    </div>
                  </div>

                  <div className="hidden md:block w-1/2" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. WEDDING EVENTS & ITINERARY */}
      <section id="event" className="py-28 sm:py-36 px-5 sm:px-8 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16 sm:mb-24">
          <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#D4AF37] block mb-2">
            WEDDING ITINERARY
          </span>
          <h2 className="font-serif text-4xl sm:text-6xl text-[#0E1712] font-normal">
            Lễ Cưới & Tiệc Mừng
          </h2>
          <div className="flex items-center justify-center gap-4 my-5 text-[#D4AF37]">
            <div className="h-[1px] w-14 bg-[#D4AF37]/50" />
            <Calendar size={16} />
            <div className="h-[1px] w-14 bg-[#D4AF37]/50" />
          </div>
          <p className="text-[#556358] text-base leading-relaxed font-light">
            Trân trọng gửi đến quý khách thời gian và địa điểm tổ chức các nghi thức trọng đại.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 items-stretch mb-16">
          {/* Ceremony Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="rounded-3xl overflow-hidden glass-luxury-light gold-hairline shadow-2xl flex flex-col"
          >
            <div className="bg-[#132219] text-white p-6 sm:p-10 border-b border-[#D4AF37]/30">
              <span className="text-[10px] font-bold tracking-[0.3em] text-[#D4AF37] uppercase block mb-1">
                {EVENTS_CONFIG.ceremony.subtitle}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-light">{EVENTS_CONFIG.ceremony.title}</h3>
              <p className="text-xs text-white/70 mt-1 font-light">
                {EVENTS_CONFIG.ceremony.description}
              </p>
            </div>

            <div className="p-6 sm:p-10 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-full bg-[#132219]/5 text-[#742636] mt-0.5 gold-hairline-subtle shrink-0">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">Thời gian</h4>
                    <p className="font-serif text-lg sm:text-xl font-medium text-[#0E1712] mt-0.5">
                      {EVENTS_CONFIG.ceremony.time}
                    </p>
                    <p className="text-xs text-[#677469]">{EVENTS_CONFIG.ceremony.lunarTime}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-full bg-[#132219]/5 text-[#742636] mt-0.5 gold-hairline-subtle shrink-0">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">Địa điểm tư gia</h4>
                    <p className="font-serif text-lg sm:text-xl font-medium text-[#0E1712] mt-0.5">
                      {EVENTS_CONFIG.ceremony.locationName}
                    </p>
                    <p className="text-sm text-[#556358] leading-relaxed font-light">
                      {EVENTS_CONFIG.ceremony.address}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#D4AF37]/20 flex flex-col xs:flex-row gap-2.5 sm:gap-3 w-full">
                <button
                  onClick={() => handleCopy(EVENTS_CONFIG.ceremony.address, 'ceremony-addr')}
                  className="w-full xs:w-auto text-center justify-center px-5 py-2.5 rounded-full border border-[#0E1712] text-[#0E1712] hover:bg-[#0E1712] hover:text-white transition-colors text-xs font-semibold tracking-wider flex items-center gap-2 whitespace-nowrap"
                >
                  {copiedType === 'ceremony-addr' ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedType === 'ceremony-addr' ? 'Đã sao chép địa chỉ' : 'Sao chép địa chỉ'}</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Reception Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="rounded-3xl overflow-hidden glass-luxury-light gold-hairline shadow-2xl flex flex-col"
          >
            <div className="bg-[#4E121E] text-white p-6 sm:p-10 border-b border-[#D4AF37]/30">
              <span className="text-[10px] font-bold tracking-[0.3em] text-[#D4AF37] uppercase block mb-1">
                {EVENTS_CONFIG.reception.subtitle}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-light">{EVENTS_CONFIG.reception.title}</h3>
              <p className="text-xs text-white/70 mt-1 font-light">
                {EVENTS_CONFIG.reception.description}
              </p>
            </div>

            <div className="p-6 sm:p-10 flex-1 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-full bg-[#4E121E]/5 text-[#742636] mt-0.5 gold-hairline-subtle shrink-0">
                    <Clock size={18} />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">Chương trình tiệc</h4>
                    {EVENTS_CONFIG.reception.program.map((p) => (
                      <p key={p} className="text-sm text-[#556358] font-light">{p}</p>
                    ))}
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-full bg-[#4E121E]/5 text-[#742636] mt-0.5 gold-hairline-subtle shrink-0">
                    <MapPin size={18} />
                  </div>
                  <div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37]">Địa điểm tổ chức</h4>
                    <p className="font-serif text-lg sm:text-xl font-medium text-[#0E1712] mt-0.5">
                      {EVENTS_CONFIG.reception.locationName}
                    </p>
                    <p className="text-sm text-[#556358] leading-relaxed font-light">
                      {EVENTS_CONFIG.reception.venueDetails}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#D4AF37]/20 flex flex-col xs:flex-row gap-2.5 sm:gap-3 w-full">
                <a
                  href={EVENTS_CONFIG.reception.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full xs:w-auto text-center justify-center px-5 py-2.5 rounded-full bg-[#742636] text-white hover:bg-[#4E121E] transition-colors text-xs font-semibold tracking-wider flex items-center gap-2 shadow-md whitespace-nowrap"
                >
                  <Navigation size={14} />
                  <span>Google Maps</span>
                </a>

                <a
                  href={EVENTS_CONFIG.reception.googleCalendarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full xs:w-auto text-center justify-center px-5 py-2.5 rounded-full border border-[#742636] text-[#742636] hover:bg-[#742636]/10 transition-colors text-xs font-semibold tracking-wider flex items-center gap-2 whitespace-nowrap"
                >
                  <Calendar size={14} />
                  <span>Lưu Vào Lịch</span>
                </a>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Haute Couture Dress Code Palette */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-luxury-light rounded-3xl p-8 sm:p-12 gold-hairline max-w-3xl mx-auto text-center shadow-xl"
        >
          <span className="text-[10px] font-bold tracking-[0.35em] text-[#D4AF37] uppercase block mb-1">
            DRESS CODE GỢI Ý
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl text-[#0E1712] font-normal mb-3">
            Bảng Màu Trang Phục Quý Phái
          </h3>
          <p className="text-sm text-[#556358] mb-8 font-light max-w-lg mx-auto">
            Để khung hình kỷ niệm cùng cô dâu & chú rể thêm phần thanh lịch và hài hòa, kính mời quý khách tham khảo 4 gam màu gợi ý:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
            {DRESS_CODE_CONFIG.map((tone) => (
              <div key={tone.name} className="flex flex-col items-center gap-2 group">
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full shadow-lg ${tone.border} border-2 transform group-hover:scale-110 transition-transform`}
                  style={{ backgroundColor: tone.color }}
                />
                <span className="text-xs font-semibold text-[#0E1712]">{tone.name}</span>
                <span className="text-[10px] text-[#677469] font-light">{tone.subtitle}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 5. PHOTO GALLERY & LIGHTBOX */}
      <section id="gallery" className="py-28 sm:py-36 bg-[#F4EFE6]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-20">
            <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#D4AF37] block mb-2">
              EXQUISITE GALLERY
            </span>
            <h2 className="font-serif text-4xl sm:text-6xl text-[#0E1712] font-normal">
              Khoảnh Khắc Ngọt Ngào
            </h2>
            <div className="flex items-center justify-center gap-4 my-5 text-[#D4AF37]">
              <div className="h-[1px] w-14 bg-[#D4AF37]/50" />
              <Crown size={16} />
              <div className="h-[1px] w-14 bg-[#D4AF37]/50" />
            </div>
            <p className="text-[#556358] text-base leading-relaxed font-light">
              Những thước phim tình yêu đong đầy cảm xúc, ghi dấu bước ngoặt trọng đại nhất của hai chúng mình.
            </p>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
              {GALLERY_CONFIG.categories.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedGalleryTab(tab.id)}
                  className={`px-5 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-colors ${selectedGalleryTab === tab.id
                      ? 'bg-[#0E1712] text-[#D4AF37] shadow-md'
                      : 'bg-white/80 text-[#556358] hover:text-[#0E1712] gold-hairline-subtle'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Photo Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <AnimatePresence initial={false} mode="popLayout">
              {filteredPhotos.map((photo, index) => (
                <motion.div
                  key={photo.src}
                  layout="position"
                  exit={{ opacity: 0, scale: 0.98 }}
                  whileHover={{ y: -6 }}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, layout: { type: 'spring', stiffness: 300, damping: 32 } }}
                  onClick={() => setActiveLightboxIndex(index)}
                  className="group relative h-80 sm:h-96 rounded-3xl overflow-hidden shadow-xl cursor-pointer bg-black/10 gold-hairline"
                >
                  <img
                    loading="lazy"
                    decoding="async"
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6 text-white">
                    <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-[#D4AF37]">
                      CHẠM ĐỂ XEM PHÓNG TO
                    </span>
                    <h4 className="font-serif text-2xl font-light mt-1 text-[#FAF8F5]">{photo.title}</h4>
                    <p className="text-xs text-white/80 line-clamp-2 mt-1 font-light">{photo.caption}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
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

      {/* 6. GUESTBOOK & WISHES */}
      <Guestbook />

      {/* 7. WEDDING GIFT BOX — VIP BLACK & GOLD CARD */}
      <section id="gift" className="py-28 sm:py-36 bg-[#F4EFE6]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#D4AF37] block mb-2">
              WEDDING GIFT
            </span>
            <h2 className="font-serif text-4xl sm:text-6xl text-[#0E1712] font-normal">
              Hộp Mừng Cưới
            </h2>
            <div className="flex items-center justify-center gap-4 my-5 text-[#D4AF37]">
              <div className="h-[1px] w-14 bg-[#D4AF37]/50" />
              <Crown size={16} />
              <div className="h-[1px] w-14 bg-[#D4AF37]/50" />
            </div>
            <p className="text-[#556358] text-base leading-relaxed font-light">
              Sự hiện diện của quý khách là món quà quý giá nhất. Tuy nhiên, nếu quý khách ở xa hoặc mong muốn gửi gắm lời chúc mừng, xin vui lòng tham khảo thông tin mừng cưới dưới đây:
            </p>
          </div>

          {/* Toggle Tabs */}
          <div className="flex justify-center mb-8 sm:mb-10 px-2">
            <div className="inline-flex p-1 sm:p-1.5 rounded-full bg-white gold-hairline shadow-md max-w-full">
              <button
                onClick={() => setActiveGiftTab('groom')}
                className={`px-3.5 sm:px-7 py-2.5 sm:py-3 rounded-full text-[11px] sm:text-xs font-bold tracking-wider sm:tracking-widest uppercase transition-colors whitespace-nowrap ${activeGiftTab === 'groom'
                    ? 'bg-[#0E1712] text-[#D4AF37] shadow-md'
                    : 'text-[#556358] hover:text-[#0E1712]'
                  }`}
              >
                <span>Mừng Chú Rể</span> <span className="hidden sm:inline">(Hoàng Minh)</span>
              </button>
              <button
                onClick={() => setActiveGiftTab('bride')}
                className={`px-3.5 sm:px-7 py-2.5 sm:py-3 rounded-full text-[11px] sm:text-xs font-bold tracking-wider sm:tracking-widest uppercase transition-colors whitespace-nowrap ${activeGiftTab === 'bride'
                    ? 'bg-[#0E1712] text-[#D4AF37] shadow-md'
                    : 'text-[#556358] hover:text-[#0E1712]'
                  }`}
              >
                <span>Mừng Cô Dâu</span> <span className="hidden sm:inline">(Ngọc An)</span>
              </button>
            </div>
          </div>

          {/* VIP Black & Gold Metal Card */}
          <div className="max-w-md mx-auto">
            <AnimatePresence mode="wait" initial={false}>
              {activeGiftTab === 'groom' ? (
                <motion.div
                  key="groom-account"
                  initial={{ opacity: 0, scale: 0.98 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-luxury-dark text-white rounded-3xl p-8 sm:p-10 gold-hairline shadow-2xl text-center relative overflow-hidden"
                >
                  <div className="absolute top-4 right-6 text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
                    VIETCOMBANK
                  </div>

                  <span className="text-[9px] font-bold tracking-[0.3em] text-[#D4AF37] uppercase block mb-1">
                    TÀI KHOẢN CHÚ RỂ
                  </span>
                  <h3 className="font-serif text-2xl font-light text-[#FAF8F5] mb-4">
                    {GIFT_CONFIG.groom.accountHolder}
                  </h3>

                  {/* QR Code Container */}
                  <div className="w-44 h-44 sm:w-52 sm:h-52 mx-auto bg-white p-3 rounded-2xl shadow-xl border-2 border-[#D4AF37]/50 mb-6 flex items-center justify-center">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={GIFT_CONFIG.groom.qrUrl}
                      alt="Mã QR Chú Rể"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="space-y-1.5 text-xs text-white/80 mb-6 font-light">
                    <p>Ngân hàng: <strong>{GIFT_CONFIG.groom.bankName}</strong> ({GIFT_CONFIG.groom.branch})</p>
                    <p className="flex items-center justify-center gap-2">
                      Số tài khoản: <strong className="font-mono text-base text-[#D4AF37] tracking-wider">{GIFT_CONFIG.groom.accountNumber}</strong>
                    </p>
                    <p>Chủ tài khoản: <strong>{GIFT_CONFIG.groom.accountHolder}</strong></p>
                  </div>

                  <button
                    onClick={() => handleCopy(GIFT_CONFIG.groom.accountNumber, 'groom')}
                    className="w-full py-3.5 rounded-full bg-[#D4AF37] hover:bg-[#C5A059] text-[#0E1712] text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg transition-colors"
                  >
                    {copiedType === 'groom' ? <Check size={16} /> : <Copy size={16} />}
                    {copiedType === 'groom' ? 'Đã sao chép số tài khoản!' : 'Sao chép số tài khoản'}
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="bride-account"
                  initial={{ opacity: 0, scale: 0.98 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-luxury-dark text-white rounded-3xl p-8 sm:p-10 gold-hairline shadow-2xl text-center relative overflow-hidden"
                >
                  <div className="absolute top-4 right-6 text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
                    {GIFT_CONFIG.bride.bankName}
                  </div>

                  <span className="text-[9px] font-bold tracking-[0.3em] text-[#D4AF37] uppercase block mb-1">
                    TÀI KHOẢN CÔ DÂU
                  </span>
                  <h3 className="font-serif text-2xl font-light text-[#FAF8F5] mb-4">
                    {GIFT_CONFIG.bride.accountHolder}
                  </h3>

                  {/* QR Code Container */}
                  <div className="w-44 h-44 sm:w-52 sm:h-52 mx-auto bg-white p-3 rounded-2xl shadow-xl border-2 border-[#D4AF37]/50 mb-6 flex items-center justify-center">
                    <img
                      loading="lazy"
                      decoding="async"
                      src={GIFT_CONFIG.bride.qrUrl}
                      alt="Mã QR Cô Dâu"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="space-y-1.5 text-xs text-white/80 mb-6 font-light">
                    <p>Ngân hàng: <strong>{GIFT_CONFIG.bride.bankName}</strong> ({GIFT_CONFIG.bride.branch})</p>
                    <p className="flex items-center justify-center gap-2">
                      Số tài khoản: <strong className="font-mono text-base text-[#D4AF37] tracking-wider">{GIFT_CONFIG.bride.accountNumber}</strong>
                    </p>
                    <p>Chủ tài khoản: <strong>{GIFT_CONFIG.bride.accountHolder}</strong></p>
                  </div>

                  <button
                    onClick={() => handleCopy(GIFT_CONFIG.bride.accountNumber, 'bride')}
                    className="w-full py-3.5 rounded-full bg-[#D4AF37] hover:bg-[#C5A059] text-[#0E1712] text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg transition-colors"
                  >
                    {copiedType === 'bride' ? <Check size={16} /> : <Copy size={16} />}
                    {copiedType === 'bride' ? 'Đã sao chép số tài khoản!' : 'Sao chép số tài khoản'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 8. CALL TO ACTION & WAX SEAL FINALE */}
      <section className="py-28 sm:py-36 bg-[#0E1712] text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#D4AF37]/10 to-transparent pointer-events-none" />
        <div className="max-w-3xl mx-auto px-5 sm:px-8 relative z-10">
          <div className="wax-seal-emblem w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-7 shadow-2xl">
            <Crown size={28} className="text-[#D4AF37]" />
          </div>

          <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#D4AF37] block mb-3">
            HẸN GẶP BẠN TRONG NGÀY TRỌNG ĐẠI
          </span>

          <h2 className="font-serif text-4xl sm:text-6xl font-light leading-tight mb-5 text-[#FAF8F5]">
            Sự Hiện Diện Của Quý Khách Là<br />Niềm Hạnh Phúc Lớn Nhất
          </h2>

          <p className="text-white/80 text-base sm:text-lg max-w-xl mx-auto leading-relaxed font-light mb-10">
            Hãy cùng chúng mình nâng ly và chia sẻ những khoảnh khắc đẹp nhất vào ngày <strong>{WEDDING_CONFIG.dateCompact}</strong>.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setIsRsvpOpen(true)}
              className="px-9 py-4 rounded-full bg-[#D4AF37] hover:bg-[#C5A059] text-[#0E1712] font-bold text-xs tracking-widest uppercase shadow-2xl hover:scale-105 transition-colors"
            >
              Xác Nhận Tham Dự Ngay
            </button>

            <button
              onClick={() => setIsEnvelopeOpen(true)}
              className="px-9 py-4 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs tracking-widest uppercase gold-hairline hover:scale-105 transition-colors"
            >
              Xem Thiệp Mời Hoàng Gia
            </button>
          </div>
        </div>
      </section>

      {/* 9. FOOTER */}
      <footer className="py-16 text-center text-[#556358] bg-[#FAF8F5] border-t border-[#D4AF37]/25">
        <div className="font-serif text-3xl font-light tracking-widest text-[#0E1712] mb-3">
          {COUPLE_CONFIG.groom.nickName} <span className="font-script text-3xl text-[#D4AF37] font-normal">&</span> {COUPLE_CONFIG.bride.nickName}
        </div>
        <p className="font-serif italic text-base text-[#3E4A40] max-w-md mx-auto mb-2 font-light">
          {WEDDING_CONFIG.footerQuote}
        </p>
        <span className="text-[10px] tracking-[0.35em] text-[#742636] uppercase font-bold block mt-6">
          {WEDDING_CONFIG.footerLocationTag}
        </span>
      </footer>

      {/* Royal Envelope Modal */}
      <RoyalEnvelopeModal isOpen={isEnvelopeOpen} onClose={() => setIsEnvelopeOpen(false)} />

      {/* RSVP Modal Dialog */}
      <RoyalRSVPModal isOpen={isRsvpOpen} onClose={() => setIsRsvpOpen(false)} />
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user" transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
    <App />
  </MotionConfig>
);
