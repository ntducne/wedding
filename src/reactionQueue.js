import { RSVP_CONFIG } from './config.js';

const reactionUrl = `${RSVP_CONFIG.apiUrl}?reaction=1`;
const jsonType = 'application/json';
const batchLimit = 50;
const debounceDelay = 2000;
const retryDelay = 10000;

const pending = { likes: 0, hearts: 0 };
const listeners = new Set();
let serverTotals = { likes: 0, hearts: 0 };
let inFlight;
let timer;

function scheduleFlush(delay) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    timer = undefined;
    void flushReactions();
  }, delay);
}

function retryBatch(batch) {
  pending.likes += batch.likes;
  pending.hearts += batch.hearts;
  scheduleFlush(retryDelay);
}

async function requestTotals(options) {
  const response = await fetch(reactionUrl, options);
  if (!response.ok) return null;

  const data = await response.json();
  if (data?.ok !== true || !Number.isInteger(data.likes) || !Number.isInteger(data.hearts)) return null;
  return { likes: data.likes, hearts: data.hearts };
}

function sendBatchBeacon(body) {
  try {
    return globalThis.navigator?.sendBeacon?.(reactionUrl, new Blob([body], { type: jsonType }));
  } catch {
    return false;
  }
}

export function addReaction(type) {
  pending[type] += 1;
  scheduleFlush(debounceDelay);
}

export async function flushReactions({ beacon = false } = {}) {
  if (inFlight && !beacon) return;

  clearTimeout(timer);
  timer = undefined;
  while (timer === undefined && (pending.likes > 0 || pending.hearts > 0)) {
    const batch = {
      likes: Math.min(pending.likes, batchLimit),
      hearts: Math.min(pending.hearts, batchLimit),
    };
    pending.likes -= batch.likes;
    pending.hearts -= batch.hearts;
    const body = JSON.stringify(batch);

    if (beacon) {
      if (sendBatchBeacon(body)) continue;
      retryBatch(batch);
      return;
    }

    inFlight = batch;
    const totals = await requestTotals({
      method: 'POST',
      headers: { 'Content-Type': jsonType },
      body,
      keepalive: true,
    }).catch(() => null);
    inFlight = undefined;

    if (!totals) {
      retryBatch(batch);
      return;
    }

    serverTotals = totals;
    for (const listener of listeners) listener(totals);
  }
}

export function onReactionTotals(listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getReactionLikeCount() {
  return serverTotals.likes + pending.likes + (inFlight?.likes ?? 0);
}

export async function loadReactionTotals(signal) {
  if (inFlight) return;
  const previousTotals = serverTotals;
  const totals = await requestTotals({ signal }).catch(() => null);
  if (totals && !signal?.aborted && !inFlight && serverTotals === previousTotals) serverTotals = totals;
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', () => { void flushReactions({ beacon: true }); });
}
