import React from 'react';
import { TIMELINE_CONFIG } from '../config';

export default function PartyTimeline({ inlineArtByTitle }) {
  return (
    <section className="main-party-timeline" aria-labelledby="party-timeline-heading">
      <h3 id="party-timeline-heading">Timeline Tiệc</h3>
      <div className="main-party-timeline-ornament" aria-hidden="true">
        <img src="/assets/cl3/ecf1552e14.png" alt="" width={36} height={21} loading="lazy" />
      </div>
      <ol className="main-party-timeline-list">
        {TIMELINE_CONFIG.map(({ time, title }) => (
          <li className="main-party-timeline-item" key={title}>
            <div className="main-party-timeline-copy">
              <time>{time}</time>
              <h4>{title}</h4>
            </div>
            <span className="main-party-timeline-heart" aria-hidden="true">♥</span>
            <span className="main-party-timeline-art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: inlineArtByTitle[title] }} />
          </li>
        ))}
      </ol>
    </section>
  );
}
