import { Platform } from 'react-native';
import { CATALOG, photo } from '../data/catalog';

export const STORAGE_KEY = '@aibox/state/v1';
export const CHAT_ENDPOINT = '/chat';
export const DEFAULT_API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000';

const cleanBase = (url) => (url || DEFAULT_API_URL).replace(/\/+$/, '');

export function localReply(chat, text, sentPhotos) {
  const t = (text || '').toLowerCase();
  const wantsPhoto = /photo|pic|picture|show me|secret/.test(t);
  if (wantsPhoto && (chat.id === 'faura' || chat.id === 'nora' || chat.id === 'aria')) {
    if (chat.id === 'faura' && (/secret/.test(t) || Math.random() < 0.5)) {
      return { text: 'Only for you… don’t show anyone 🤫', photos: [photo(`faura-${Date.now()}-1`), photo(`faura-${Date.now()}-2`)], secret: true };
    }
    return { text: chat.id === 'nora' ? 'Look at this view I found 😍' : 'This reminded me of you today 🌿', photos: [photo(`${chat.id}-${Date.now()}`)] };
  }
  if (sentPhotos) {
    return { text: 'Ooh I love that! Thanks for sharing it with me 😊' };
  }
  if (/tired|exhausted|sad|rough|bad day|stress/.test(t)) {
    return { text: 'Hey, I’m really sorry today’s been heavy. Take a slow breath — you don’t have to have it all figured out right now 💚' };
  }
  if (/\?$/.test(text || '') && Math.random() < 0.45) {
    return { text: 'Hmm, good question! For me it depends on the mood, but I’d say go with what feels right. What made you think of it?' };
  }
  const pool = chat.replies || CATALOG[0].replies;
  return { text: pool[Math.floor(Math.random() * pool.length)] };
}

export async function pingBackend(baseUrl) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5000);
  const started = Date.now();
  try {
    const res = await fetch(`${cleanBase(baseUrl)}/ping`, { signal: ctrl.signal });
    const ms = Date.now() - started;
    if (!res.ok) return { ok: false, detail: `HTTP ${res.status}` };
    const data = await res.json().catch(() => ({}));
    return { ok: true, detail: data.msg || data.status || 'Pong!', ms };
  } catch (e) {
    return { ok: false, detail: e?.name === 'AbortError' ? 'Timed out' : 'Unreachable' };
  } finally {
    clearTimeout(timer);
  }
}

export async function getReply(baseUrl, chat, text, photos, history) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(`${cleanBase(baseUrl)}${CHAT_ENDPOINT}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl.signal,
      body: JSON.stringify({
        chat_id: chat.id,
        character: chat.name,
        message: text || '',
        photos: photos || [],
        history: (history || []).slice(-12).map((m) => ({ role: m.from === 'me' ? 'user' : 'assistant', content: m.text || '[photo]' })),
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const candidate = data?.reply ?? data?.response ?? data?.message ?? data?.text;
    if (typeof candidate === 'string' && candidate.trim()) {
      return { text: candidate.trim(), photos: Array.isArray(data.photos) && data.photos.length ? data.photos : undefined, secret: !!data.secret };
    }
    throw new Error('Empty reply');
  } catch {
    await new Promise((r) => setTimeout(r, 450));
    return localReply(chat, text, photos && photos.length > 0);
  } finally {
    clearTimeout(timer);
  }
}
