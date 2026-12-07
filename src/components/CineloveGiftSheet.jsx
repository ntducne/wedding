import React, { useEffect, useRef, useState } from 'react';
import { GIFT_CONFIG } from '../config';

export function Sheet({ label, onClose, className = '', children }) {
  const sheet = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const onKey = event => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    sheet.current?.focus();
    return () => { document.removeEventListener('keydown', onKey); previous?.focus?.(); };
  }, [onClose]);
  return <div className="cl2-sheet-layer" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className={`cl2-sheet ${className}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={sheet} data-lenis-prevent>
      <button type="button" className="cl2-sheet-close" onClick={onClose} aria-label="Đóng">×</button>
      {children}
    </div>
  </div>;
}

function Account({ title, account }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(account.accountNumber);
    } catch {
      const field = document.createElement('textarea');
      field.value = account.accountNumber;
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return <>
    <div className="cl2-account-label">{title}</div>
    <div className="cl2-account">
      <img src={account.qrUrl} alt={`Mã QR mừng cưới ${title.toLowerCase()}`} loading="lazy" />
      <div className="cl2-account-info">
        <span>{account.accountHolder}</span>
        <span className="cl2-account-bank">{account.bankName}</span>
        <span className="cl2-account-number">{account.accountNumber}</span>
        <button type="button" className="cl2-copy" onClick={copy}>{copied ? 'Đã sao chép' : 'Sao chép số TK'}</button>
      </div>
    </div>
  </>;
}

export default function GiftSheet({ onClose, className }) {
  return <Sheet label="QR Chuyển Khoản" onClose={onClose} className={className}>
    <h2>QR Chuyển Khoản</h2>
    <span className="cl2-sheet-arc" aria-hidden="true" />
    <h3>Gửi Quà Mừng</h3>
    <p>Quét QR code để gửi yêu thương trực tiếp tới:</p>
    <Account title="Chú rể" account={GIFT_CONFIG.groom} />
    <Account title="Cô dâu" account={GIFT_CONFIG.bride} />
  </Sheet>;
}
