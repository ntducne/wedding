import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Check, Heart, Loader2, Send, X } from 'lucide-react';
import { Input, Label, ListBox, Select, TextArea, TextField } from '@heroui/react';
import WeddingDecoration from './WeddingDecoration';
import { RSVP_CONFIG } from '../config';

const Guestbook = memo(function Guestbook({ formOnly = false, onWishSaved }) {
  const [sheetWishes, setSheetWishes] = useState([]);
  const [loadWishesError, setLoadWishesError] = useState('');
  const loadController = useRef(null);
  const loadWishes = useCallback(async () => {
    loadController.current?.abort();
    const controller = new AbortController();
    loadController.current = controller;
    try {
      const response = await fetch(RSVP_CONFIG.apiUrl, { signal: controller.signal });
      const data = await response.json();
      if (!response.ok || data.ok !== true || !Array.isArray(data.wishes)) {
        throw new Error(response.status === 405
          ? 'API trên website chưa được cập nhật để tải lời chúc.'
          : data.message || 'Chưa tải được lời chúc. Vui lòng quay lại sau.');
      }
      setSheetWishes(data.wishes);
      setLoadWishesError('');
    } catch (err) {
      if (err.name !== 'AbortError') setLoadWishesError(err.message || 'Chưa tải được lời chúc. Vui lòng quay lại sau.');
    }
  }, []);

  useEffect(() => {
    if (formOnly) return;
    loadWishes();
    const interval = setInterval(loadWishes, 60000);
    return () => {
      loadController.current?.abort();
      clearInterval(interval);
    };
  }, [formOnly, loadWishes]);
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
      setWishSuccessMessage('Đã gửi lời chúc.');
      if (!formOnly) loadWishes();
      onWishSaved?.(result);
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

  const formContent = (
<div className="glass-luxury-light rounded-3xl p-6 sm:p-8 gold-hairline shadow-2xl">

        {wishErrorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-invitation-accent/10 border border-invitation-accent text-left flex items-start gap-3 shadow-sm"
          >
            <div className="p-1.5 rounded-full bg-invitation-accent/15 text-[#8B0000] shrink-0 mt-0.5">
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
              className="text-[#8B0000]/60 hover:text-[#8B0000] p-1 rounded-full hover:bg-invitation-shade/5 transition-colors"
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
            className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-invitation-accent/10 border border-invitation-accent text-left flex items-start gap-3 shadow-sm"
          >
            <div className="p-1.5 rounded-full bg-invitation-accent/15 text-[#8B0000] shrink-0 mt-0.5">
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
              className="text-[#8B0000]/60 hover:text-[#8B0000] p-1 rounded-full hover:bg-invitation-shade/5 transition-colors"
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
                      ? 'bg-invitation-accent text-invitation-on-accent scale-110 shadow-sm'
                      : 'bg-invitation-paper hover:bg-invitation-paper gold-hairline-subtle'
                    }`}
                >
                  {emoji}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isWishLoading}
              className="w-full whitespace-nowrap px-6 py-3.5 rounded-full bg-invitation-accent hover:bg-invitation-accent hover:brightness-90 text-invitation-on-accent border border-invitation-edge text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2 shadow-lg transition-colors disabled:opacity-70 cursor-pointer disabled:cursor-not-allowed"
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
  );
  if (formOnly) return <div className="guestbook-form-only">{formContent}</div>;

  return (
    <section id="wishes" className="wedding-decorated-section py-28 sm:py-36 px-5 sm:px-8 max-w-6xl mx-auto">
        <WeddingDecoration kind="hearts" side="right" />
      <div className="text-center max-w-2xl mx-auto mb-16">
        <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#8B0000] block mb-2">
          GUESTBOOK
        </span>
        <h2 className="font-serif text-4xl sm:text-6xl text-[#8B0000] font-normal">
          Sổ Lưu Bút
        </h2>
        <div className="flex items-center justify-center gap-4 my-5 text-[#8B0000]">
          <div className="h-[1px] w-14 bg-invitation-accent/50" />
          <Heart size={16} fill="currentColor" />
          <div className="h-[1px] w-14 bg-invitation-accent/50" />
        </div>
        <p className="text-[#79515C] text-base leading-relaxed font-light">
          Mỗi lời chúc phúc từ quý khách là món quà vô giá, tiếp thêm yêu thương cho hành trình trăm năm của đôi bạn trẻ.
        </p>
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-6 sm:gap-8 items-start">
      {formContent}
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


export default Guestbook;
