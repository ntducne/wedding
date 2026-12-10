import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { AlertCircle, Heart, Loader2, Send, Sparkles, X } from 'lucide-react';
import { Input, Label, ListBox, Select, TextArea, TextField } from '@heroui/react';
import { COUPLE_CONFIG, RSVP_CONFIG } from '../config';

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

const FORM_CLASSES = {
  form: 'cl4-rsvp-fields',
  field: 'cl4-rsvp-field',
  select: 'cl4-rsvp-field',
  label: 'cl4-rsvp-label',
  control: 'cl4-rsvp-control',
  popover: 'cl4-rsvp-popover',
  row: 'cl4-rsvp-row',
  submit: 'cl4-rsvp-submit',
  error: 'cl4-rsvp-error',
  success: 'cl4-rsvp-success',
};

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

export default function RsvpForm() {
  const [formData, setFormData] = useState({ ...EMPTY_RSVP_FORM });
  const [submittedAttendance, setSubmittedAttendance] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const requestControllerRef = useRef(null);

  useEffect(() => () => requestControllerRef.current?.abort(), []);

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

  return (
    <section className="royal-rsvp-inline">
      {submittedAttendance === 'yes' && createPortal(<RSVPFireworks />, document.body)}
      {submittedAttendance ? (
        <div className={FORM_CLASSES.success}>
          <div className="absolute left-2 top-4 text-[#D7AA64]/70" aria-hidden="true"><Sparkles size={22} strokeWidth={1.2} /></div>
          <div className="absolute right-3 top-14 text-[#D7AA64]/70" aria-hidden="true"><Sparkles size={16} strokeWidth={1.2} /></div>
          <motion.img
            src="/assets/cl4/rsvp-couple.webp"
            alt=""
            width={280}
            height={420}
            initial={{ opacity: 0, y: 16, scale: .92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className="relative block w-auto h-40 mx-auto mb-5"
          />
          <span className="text-[10px] font-bold tracking-[0.3em] text-[#8B0000] uppercase block mb-2">
            {submittedAttendance === 'yes' ? 'HỒI ÂM HOÀN TẤT' : 'ĐÃ NHẬN LỜI HỒI ÂM'}
          </span>
          <FitLine className="font-serif text-[#8B0000] mb-3 font-normal leading-tight" maxSize={34} minSize={16}>
            {submittedAttendance === 'yes' ? 'Trân Trọng Cảm Ơn Bạn!' : 'Cảm Ơn Bạn Đã Hồi Âm!'}
          </FitLine>
          <div className="flex items-center justify-center gap-3 mb-5" aria-hidden="true">
            <span className="w-12 h-px bg-invitation-accent" /><Heart size={13} className="text-[#8B0000]" fill="currentColor" /><span className="w-12 h-px bg-invitation-accent" />
          </div>
          <p className="text-[#79515C] text-sm leading-relaxed max-w-md mx-auto mb-7 font-light">
            {submittedAttendance === 'yes'
              ? 'Phản hồi của bạn đã được lưu lại trang trọng. Chúng mình rất mong chờ được đón tiếp bạn tại tiệc mừng!'
              : 'Chúng mình rất tiếc vì chưa thể đón tiếp bạn trong ngày vui. Cảm ơn bạn đã dành thời gian hồi âm và gửi lời chúc đến hai đứa!'}
          </p>
        </div>
      ) : (
        <div>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={FORM_CLASSES.error}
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

          <form onSubmit={handleSubmit} className={FORM_CLASSES.form}>
            <TextField value={formData.name} onChange={(value) => setFormData({ ...formData, name: value })} isRequired className={FORM_CLASSES.field}>
              <Label className={FORM_CLASSES.label}>Họ và tên của bạn</Label>
              <Input type="text"
                className={FORM_CLASSES.control} />
            </TextField>

            <Select value={formData.side}
              onChange={(value) => setFormData({ ...formData, side: value })} className={FORM_CLASSES.select} aria-label="Bạn là khách của ai?">
              <Label className={FORM_CLASSES.label}>Bạn là khách của ai?</Label>
              <Select.Trigger className={FORM_CLASSES.control}><Select.Value /><Select.Indicator /></Select.Trigger>
              <Select.Popover className={FORM_CLASSES.popover}><ListBox><ListBox.Item id="both" textValue="Bạn chung của cả hai">Bạn chung của cả hai</ListBox.Item>
                <ListBox.Item id="groom" textValue={`Nhà trai (Chú rể ${COUPLE_CONFIG.groom.shortName})`}>Nhà trai (Chú rể {COUPLE_CONFIG.groom.shortName})</ListBox.Item>
                <ListBox.Item id="bride" textValue={`Nhà gái (Cô dâu ${COUPLE_CONFIG.bride.shortName})`}>Nhà gái (Cô dâu {COUPLE_CONFIG.bride.shortName})</ListBox.Item></ListBox></Select.Popover>
            </Select>

            <div className={FORM_CLASSES.row}>
              <Select value={formData.attending}
                onChange={(value) => setFormData({ ...formData, attending: value })} className={FORM_CLASSES.select} aria-label="Bạn sẽ tham dự chứ?">
                <Label className={FORM_CLASSES.label}>Bạn sẽ tham dự chứ?</Label>
                <Select.Trigger className={FORM_CLASSES.control}><Select.Value /><Select.Indicator /></Select.Trigger>
                <Select.Popover className={FORM_CLASSES.popover}><ListBox><ListBox.Item id="yes" textValue="✨ Chắc chắn tôi sẽ tham dự">✨ Chắc chắn tôi sẽ tham dự</ListBox.Item>
                  <ListBox.Item id="no" textValue="💌 Rất tiếc tôi có lịch bận">💌 Rất tiếc tôi có lịch bận</ListBox.Item></ListBox></Select.Popover>
              </Select>

              <TextField
                value={formData.guests}
                onChange={(value) => setFormData({ ...formData, guests: value })}
                isRequired={formData.attending === 'yes'}
                isDisabled={formData.attending === 'no'}
                className={FORM_CLASSES.field}
              >
                <Label className={FORM_CLASSES.label}>Số người tham dự</Label>
                <Input type="number" inputMode="numeric" min={1} max={5} step={1} className={FORM_CLASSES.control} />
              </TextField>
            </div>

            <TextField value={formData.message} onChange={(value) => setFormData({ ...formData, message: value })} className={FORM_CLASSES.field}>
              <Label className={FORM_CLASSES.label}>Lời chúc gửi đến Cô Dâu & Chú Rể</Label>
              <TextArea rows={2}
                placeholder="Gửi gắm đôi lời nhắn nhủ yêu thương..." className={FORM_CLASSES.control} />
            </TextField>

            <button
              type="submit"
              disabled={isLoading}
              className={FORM_CLASSES.submit}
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
    </section>
  );
}
