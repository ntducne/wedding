import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { AlertCircle, Heart, Loader2, Mail, Send, Sparkles, X } from 'lucide-react';
import { Input, Label, ListBox, Modal, Select, TextArea, TextField } from '@heroui/react';
import { COUPLE_CONFIG, RSVP_CONFIG } from '../config';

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
  attending: 'yes',
  side: RSVP_CONFIG.defaultSide,
  guests: '1',
  message: '',
};

const DIALOG_FORM_CLASSES = {
  form: 'space-y-4',
  field: 'wedding-field min-w-0',
  select: 'wedding-field w-full min-w-0',
  label: 'wedding-label',
  control: 'wedding-control',
  popover: 'wedding-select-popover',
  row: 'grid grid-cols-1 sm:grid-cols-2 gap-4',
  submit: 'w-full mt-3 py-3.5 px-6 rounded-xl bg-invitation-accent hover:bg-invitation-accent hover:brightness-90 text-invitation-on-accent border border-invitation-edge font-semibold text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg transition-colors disabled:opacity-75 cursor-pointer disabled:cursor-not-allowed',
  error: 'mb-5 p-3.5 sm:p-4 rounded-2xl bg-invitation-accent/10 border border-invitation-accent text-left flex items-start gap-3 shadow-sm',
  success: 'relative py-5 sm:py-8 text-center',
};

// Keeps a single line of text on one line: starts at maxSize and shrinks until it fits its own width.
// Measured rather than derived from a ratio, because the serif fallback (and so the text width) differs by device.
function FitLine({ as: Tag = 'h3', className, maxSize = 36, minSize = 16, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const fit = () => {
      element.style.fontSize = `${maxSize}px`;
      const available = element.clientWidth;
      const needed = element.scrollWidth;
      if (needed > available && available > 0) element.style.fontSize = `${Math.max(minSize, Math.floor(maxSize * available / needed * 0.98))}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element.parentElement);
    document.fonts?.ready.then(fit);
    return () => observer.disconnect();
  }, [children, maxSize, minSize]);
  return <Tag ref={ref} className={className} style={{ whiteSpace: 'nowrap' }}>{children}</Tag>;
}

export default function RoyalRSVPModal({ isOpen = true, onClose = () => {}, inline = false, formClasses = DIALOG_FORM_CLASSES, showNamePlaceholder = true, successImage, guestTerm = 'quý khách' }) {
  const guestSentence = guestTerm.charAt(0).toUpperCase() + guestTerm.slice(1);
  const guestTitle = guestTerm.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  const [formData, setFormData] = useState({ ...EMPTY_RSVP_FORM });
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedAttendance, setSubmittedAttendance] = useState(null);
  const [showFireworks, setShowFireworks] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const requestControllerRef = useRef(null);

  useEffect(() => () => requestControllerRef.current?.abort(), []);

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
    if (inline) {
      setFormData({ ...EMPTY_RSVP_FORM });
      setIsSuccess(false);
      setSubmittedAttendance(null);
      setShowFireworks(false);
      setErrorMessage('');
    }
    onClose();
  };


  const content = (
    isSuccess ? (
              <div className={formClasses.success}>
                <div className="absolute left-2 top-4 text-[#D7AA64]/70" aria-hidden="true"><Sparkles size={22} strokeWidth={1.2} /></div>
                <div className="absolute right-3 top-14 text-[#D7AA64]/70" aria-hidden="true"><Sparkles size={16} strokeWidth={1.2} /></div>
                {successImage ? <motion.img
                  src={successImage}
                  alt=""
                  width={280}
                  height={420}
                  initial={{ opacity: 0, y: 16, scale: .92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                  className="relative block w-auto h-40 mx-auto mb-5"
                /> : <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                  className="relative w-28 h-28 bg-invitation-accent text-invitation-on-accent rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_12px_30px_rgba(139,0,0,0.2)] border-[6px] border-invitation-accent"
                >
                  {submittedAttendance === 'yes' ? <WeddingDressIcon /> : <Mail size={48} strokeWidth={1.3} />}
                </motion.div>}
                <span className="text-[10px] font-bold tracking-[0.3em] text-[#8B0000] uppercase block mb-2">
                  {submittedAttendance === 'yes' ? 'HỒI ÂM HOÀN TẤT' : 'ĐÃ NHẬN LỜI HỒI ÂM'}
                </span>
                {inline ? <FitLine className="font-serif text-[#8B0000] mb-3 font-normal leading-tight" maxSize={34} minSize={16}>
                  {submittedAttendance === 'yes' ? `Trân Trọng Cảm Ơn ${guestTitle}!` : `Cảm Ơn ${guestTitle} Đã Hồi Âm!`}
                </FitLine> : <h3 className="font-serif text-3xl sm:text-4xl text-[#8B0000] mb-3 font-normal max-w-md mx-auto leading-tight">
                  {submittedAttendance === 'yes' ? `Trân Trọng Cảm Ơn ${guestTitle}!` : `Cảm Ơn ${guestTitle} Đã Hồi Âm!`}
                </h3>}
                <div className="flex items-center justify-center gap-3 mb-5" aria-hidden="true">
                  <span className="w-12 h-px bg-invitation-accent" /><Heart size={13} className="text-[#8B0000]" fill="currentColor" /><span className="w-12 h-px bg-invitation-accent" />
                </div>
                <p className="text-[#79515C] text-sm leading-relaxed max-w-md mx-auto mb-7 font-light">
                  {submittedAttendance === 'yes'
                    ? `Phản hồi của ${guestTerm} đã được lưu lại trang trọng. Chúng mình rất mong chờ được đón tiếp ${guestTerm} tại tiệc mừng!`
                    : `Chúng mình rất tiếc vì chưa thể đón tiếp ${guestTerm} trong ngày vui. Cảm ơn ${guestTerm} đã dành thời gian hồi âm và gửi lời chúc đến hai đứa!`}
                </p>
                {!inline && <button
                  onClick={handleReset}
                  className="px-8 py-3.5 bg-invitation-accent hover:bg-invitation-accent text-invitation-on-accent border border-invitation-edge rounded-full text-xs font-semibold tracking-widest uppercase transition-colors shadow-md"
                >
                  Đóng thông báo
                </button>}
              </div>
            ) : (
              <div>
                {!inline && <div className="text-center mb-7">
                  <span className="text-[10px] font-bold tracking-[0.35em] text-[#8B0000] uppercase block mb-1.5">
                    XÁC NHẬN THAM DỰ
                  </span>
                  <h3 className="font-serif text-3xl sm:text-4xl text-[#8B0000] font-normal">
                    Hẹn Gặp {guestTitle}
                  </h3>
                  <p className="text-xs text-[#89636D] mt-2 font-light">
                    {RSVP_CONFIG.note}
                  </p>
                </div>}


                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={formClasses.error}
                    role="alert"
                  >
                    <div className="p-1.5 rounded-full bg-invitation-accent/15 text-[#8B0000] shrink-0 mt-0.5">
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
                      className="text-[#8B0000]/60 hover:text-[#8B0000] p-1 rounded-full hover:bg-invitation-shade/5 transition-colors"
                      title="Đóng thông báo lỗi"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                )}

                <form onSubmit={handleSubmit} className={formClasses.form}>
                  <TextField value={formData.name} onChange={(value) => setFormData({ ...formData, name: value })} isRequired className={formClasses.field}>
                    <Label className={formClasses.label}>Họ và tên của {guestTerm}</Label>
                    <Input type="text"
                      placeholder={showNamePlaceholder ? "Ví dụ: Nguyễn Văn An" : undefined} className={formClasses.control} />
                  </TextField>

                  <Select value={formData.side}
                    onChange={(value) => setFormData({ ...formData, side: value })} className={formClasses.select} aria-label={`${guestSentence} là khách của ai?`}>
                    <Label className={formClasses.label}>{guestSentence} là khách của ai?</Label>
                    <Select.Trigger className={formClasses.control}><Select.Value /><Select.Indicator /></Select.Trigger>
                    <Select.Popover className={formClasses.popover}><ListBox><ListBox.Item id="both" textValue="Bạn chung của cả hai">Bạn chung của cả hai</ListBox.Item>
                      <ListBox.Item id="groom" textValue={`Nhà trai (Chú rể ${COUPLE_CONFIG.groom.shortName})`}>Nhà trai (Chú rể {COUPLE_CONFIG.groom.shortName})</ListBox.Item>
                      <ListBox.Item id="bride" textValue={`Nhà gái (Cô dâu ${COUPLE_CONFIG.bride.shortName})`}>Nhà gái (Cô dâu {COUPLE_CONFIG.bride.shortName})</ListBox.Item></ListBox></Select.Popover>
                  </Select>

                  <div className={formClasses.row}>
                    <Select value={formData.attending}
                      onChange={(value) => setFormData({ ...formData, attending: value })} className={formClasses.select} aria-label={`${guestSentence} sẽ tham dự chứ?`}>
                      <Label className={formClasses.label}>{guestSentence} sẽ tham dự chứ?</Label>
                      <Select.Trigger className={formClasses.control}><Select.Value /><Select.Indicator /></Select.Trigger>
                      <Select.Popover className={formClasses.popover}><ListBox><ListBox.Item id="yes" textValue="✨ Chắc chắn tôi sẽ tham dự">✨ Chắc chắn tôi sẽ tham dự</ListBox.Item>
                        <ListBox.Item id="no" textValue="💌 Rất tiếc tôi có lịch bận">💌 Rất tiếc tôi có lịch bận</ListBox.Item></ListBox></Select.Popover>
                    </Select>

                    <TextField
                      value={formData.guests}
                      onChange={(value) => setFormData({ ...formData, guests: value })}
                      isRequired={formData.attending === 'yes'}
                      isDisabled={formData.attending === 'no'}
                      className={formClasses.field}
                    >
                      <Label className={formClasses.label}>Số người tham dự</Label>
                      <Input type="number" inputMode="numeric" min={1} max={5} step={1} className={formClasses.control} />
                    </TextField>
                  </div>

                  <TextField value={formData.message} onChange={(value) => setFormData({ ...formData, message: value })} className={formClasses.field}>
                    <Label className={formClasses.label}>Lời chúc gửi đến Cô Dâu & Chú Rể</Label>
                    <TextArea rows={2}
                      placeholder="Gửi gắm đôi lời nhắn nhủ yêu thương..." className={formClasses.control} />
                  </TextField>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={formClasses.submit}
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
            )
  );
  if (inline) return <section className="royal-rsvp-inline">{isSuccess && showFireworks && createPortal(<RSVPFireworks />, document.body)}{content}</section>;

  return (
    <Modal isOpen={isOpen} onOpenChange={(open) => { if (!open) handleReset(); }}>
      <Modal.Backdrop
        isDismissable
        className="rsvp-modal-backdrop bg-invitation-shade/10 backdrop-blur-[2px]"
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
            className="w-full max-w-xl bg-invitation-paper rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl gold-hairline max-h-[calc(100dvh-1rem)] sm:max-h-[92vh] overflow-y-auto overscroll-contain [touch-action:pan-y] [-webkit-overflow-scrolling:touch]"
          >
            <Modal.CloseTrigger
              aria-label="Đóng"
              className="absolute top-4 right-4 sm:top-5 sm:right-5 text-invitation-accent p-2 rounded-full bg-invitation-paper border border-invitation-accent/50 hover:bg-invitation-soft transition-colors"
            >
              <X size={20} />
            </Modal.CloseTrigger>

            {content}
          </Modal.Dialog>
          </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
