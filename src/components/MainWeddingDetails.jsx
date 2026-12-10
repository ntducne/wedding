import React from 'react';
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
