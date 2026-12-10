import React from 'react';
import { Calendar, QrCode } from 'lucide-react';
import { EVENTS_CONFIG } from '../config';
import { partyTimeline } from './partyTimeline';

export function MainPartyTimeline({ showDescriptions = true, inlineArtByTitle = {} }) {
  return (
    <section className="main-party-timeline" aria-labelledby="party-timeline-heading">
      <h3 id="party-timeline-heading">Timeline Tiệc</h3>
      <div className="main-party-timeline-ornament" aria-hidden="true">
        <img src="/assets/cl3/ecf1552e14.png" alt="" width={36} height={21} loading="lazy" />
      </div>
      <ol className="main-party-timeline-list">
        {partyTimeline.map(({ time, title, description, illustration }) => (
          <li className="main-party-timeline-item" key={title}>
            <div className="main-party-timeline-copy">
              <time>{time}</time>
              <h4>{title}</h4>
              {showDescriptions && <p>{description}</p>}
            </div>
            <span className="main-party-timeline-heart" aria-hidden="true">♥</span>
            {inlineArtByTitle[title] ? (
              <span className="main-party-timeline-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: inlineArtByTitle[title] }} />
            ) : (
              <img className="main-party-timeline-art" src={illustration} alt="" loading="lazy" />
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function MainWeddingAddress({ onOpenGift }) {
  const reception = EVENTS_CONFIG.reception;
  return (
    <section className="main-wedding-address" aria-labelledby="wedding-address-heading">
      <div className="main-wedding-address-map">
        <img className="main-wedding-address-route" src="/assets/cl2/5693cb43-1d21-4836-be7c-69e703f3ccc7.png" alt="" loading="lazy" />
        <img className="main-wedding-address-title" src="/assets/cl2/9c01aa31-3bae-48ba-aa73-64b67b69668a.png" alt="" loading="lazy" />
        <a className="main-wedding-directions main-wedding-directions-bride" href={reception.googleMapsUrl} target="_blank" rel="noopener noreferrer" aria-label="Chỉ đường đến tiệc cưới (nút Nhà gái)">Chỉ đường</a>
        <a className="main-wedding-directions main-wedding-directions-groom" href={reception.googleMapsUrl} target="_blank" rel="noopener noreferrer" aria-label="Chỉ đường đến tiệc cưới (nút Nhà trai)">Chỉ đường</a>
      </div>
      <div className="main-wedding-address-details">
        <div className="main-wedding-address-copy">
          <h3 id="wedding-address-heading">Địa điểm tổ chức tiệc cưới</h3>
          <p className="main-wedding-address-name">{reception.locationName}</p>
          <address>{reception.address}</address>
          <a className="main-wedding-calendar" href={reception.googleCalendarUrl} target="_blank" rel="noopener noreferrer"><Calendar size={16} /> Lưu vào lịch</a>
        </div>
        <div className="main-wedding-gift-stickers">
          <button className="main-wedding-gift-trigger" type="button" onClick={onOpenGift} aria-label="Mở hộp quà mừng" aria-haspopup="dialog">
            <img src="/assets/cl2/bc7ro23uqhun7ge954163l.png" alt="" width={64} height={64} loading="lazy" />
          </button>
          <img src="/assets/cl2/324y1yasrmto6ti5s2a2oo.png" alt="" width={113} height={133} loading="lazy" />
        </div>
      </div>
    </section>
  );
}

export function MainWeddingGift({ onOpen }) {
  return (
    <section id="gift" className="main-wedding-gift" aria-labelledby="wedding-gift-heading">
      <div className="main-wedding-gift-card">
        <div className="main-wedding-gift-copy">
          <h2 id="wedding-gift-heading">Hộp Mừng Cưới</h2>
          <p>Quý khách có thể quét mã QR của cô dâu hoặc chú rể để gửi quà mừng.</p>
        </div>
        <div className="main-wedding-gift-art" aria-hidden="true">
          <img className="main-wedding-gift-couple" src="/assets/cl3/2a36e9013f.png" alt="" width={1174} height={1760} loading="lazy" />
          <img className="main-wedding-gift-box" src="/assets/cl3/ab3213d920.png" alt="" width={800} height={800} loading="lazy" />
        </div>
        <button className="main-wedding-gift-qr" type="button" onClick={onOpen} aria-haspopup="dialog">
          <QrCode size={18} aria-hidden="true" /> Xem mã QR
        </button>
      </div>
    </section>
  );
}
