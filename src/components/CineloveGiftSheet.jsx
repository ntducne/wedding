import React, { useState } from 'react';
import { Drawer } from '@heroui/react';
import { GIFT_CONFIG } from '../config';

function Account({ title, account }) {
  const [copied, setCopied] = useState(false);
  const copy = async (event) => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(account.accountNumber);
    } catch {
      const drawer = button.closest('[role="dialog"]');
      if (!drawer?.isConnected) return;
      const field = document.createElement('textarea');
      field.value = account.accountNumber;
      field.readOnly = true;
      field.style.position = 'fixed';
      field.style.opacity = '0';
      drawer.appendChild(field);
      try {
        field.select();
        if (!document.execCommand('copy')) return;
      } finally {
        field.remove();
        button.focus({ preventScroll: true });
      }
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

export default function GiftSheet({ isOpen, onClose, className = '' }) {
  return <Drawer isOpen={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
    <Drawer.Backdrop className="cl2-gift-drawer-backdrop" isDismissable>
      <Drawer.Content placement="bottom" className="cl2-gift-drawer-content">
        <Drawer.Dialog className={`cl2-sheet ${className}`} data-lenis-prevent>
          <Drawer.Handle />
          <Drawer.CloseTrigger aria-label="Đóng" />
          <Drawer.Header className="cl2-gift-drawer-header">
            <Drawer.Heading level={2}>QR Chuyển Khoản</Drawer.Heading>
            <span className="cl2-sheet-arc" aria-hidden="true" />
            <h3>Gửi Quà Mừng</h3>
            <p>Quét QR code để gửi yêu thương trực tiếp tới:</p>
          </Drawer.Header>
          <Drawer.Body>
            <Account title="Chú rể" account={GIFT_CONFIG.groom} />
            <Account title="Cô dâu" account={GIFT_CONFIG.bride} />
          </Drawer.Body>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  </Drawer>;
}
