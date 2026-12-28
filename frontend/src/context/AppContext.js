import React, {
  createContext, useCallback, useContext, useEffect, useRef, useState,
} from 'react';
import { BackHandler, Platform, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { byId, buildInitialThreads, clock, CATALOG, DEFAULT_ME, msg } from '../data/catalog';
import { DEFAULT_API_URL, getReply, STORAGE_KEY } from '../services/chat';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { width } = useWindowDimensions();
  const wide = width >= 860;
  const dockProfile = width >= 1180;

  const [tab, setTab] = useState('chats');
  const [activeId, setActiveId] = useState(null);
  const [profileId, setProfileId] = useState(null);
  const [savedFilter, setSavedFilter] = useState(null);
  const [savedFromChat, setSavedFromChat] = useState(false);
  const [me, setMe] = useState(DEFAULT_ME);
  const [apiUrl, setApiUrl] = useState(DEFAULT_API_URL);
  const [threads, setThreads] = useState(buildInitialThreads);
  const [lightbox, setLightbox] = useState(null);
  const [toast, setToast] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  const timers = useRef({});
  const toastTimer = useRef(null);
  const visibleChatRef = useRef(null);

  const currentId = tab === 'chats' ? (activeId ?? (wide ? CATALOG[0].id : null)) : null;
  const profileOverlayActive = !!profileId && (!wide || !dockProfile);

  visibleChatRef.current =
    tab === 'chats' && currentId && !profileOverlayActive && (wide || !profileId) ? currentId : null;

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && alive) {
          const saved = JSON.parse(raw);
          if (saved.threads) {
            const fresh = buildInitialThreads();
            const merged = { ...fresh };
            Object.keys(fresh).forEach((k) => {
              if (saved.threads[k]) merged[k] = { ...fresh[k], ...saved.threads[k], typing: false };
            });
            setThreads(merged);
          }
          if (saved.me) setMe({ ...DEFAULT_ME, ...saved.me });
          if (saved.apiUrl) setApiUrl(saved.apiUrl);
        }
      } catch {}
      if (alive) setHydrated(true);
    })();
    return () => {
      alive = false;
      Object.values(timers.current).forEach(clearTimeout);
      clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return undefined;
    const t = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ threads, me, apiUrl })).catch(() => {});
    }, 400);
    return () => clearTimeout(t);
  }, [threads, me, apiUrl, hydrated]);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') document.title = 'AI Box';
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (lightbox) { setLightbox(null); return true; }
      if (profileId) { setProfileId(null); return true; }
      if (!wide && tab === 'chats' && activeId) { setActiveId(null); return true; }
      if (tab !== 'chats') { setTab('chats'); setSavedFromChat(false); return true; }
      return false;
    });
    return () => sub.remove();
  }, [lightbox, profileId, tab, activeId, wide]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (typeof document !== 'undefined' && document.querySelector('[data-aibox-modal="1"]')) return;
      if (lightbox) setLightbox(null);
      else if (profileId) setProfileId(null);
      else if (tab !== 'chats') { setTab('chats'); setSavedFromChat(false); }
      else if (!wide && activeId) setActiveId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, profileId, tab, activeId, wide]);

  const patch = useCallback((id, fn) => {
    setThreads((all) => ({ ...all, [id]: { ...all[id], ...fn(all[id]) } }));
  }, []);

  const editMsg = useCallback((id, mid, fn) => {
    patch(id, (t) => ({ messages: t.messages.map((m) => (m.id === mid ? { ...m, ...fn(m) } : m)) }));
  }, [patch]);

  const showToast = useCallback((item) => {
    setToast(typeof item === 'string' ? { info: true, text: item } : item);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }, []);

  const openChat = useCallback((id) => {
    patch(id, () => ({ joined: true, unread: 0 }));
    setActiveId(id);
    setTab('chats');
    setProfileId(null);
    setSavedFromChat(false);
  }, [patch]);

  const send = useCallback((id, text, photos, secret) => {
    const chat = byId[id];
    if (!chat) return;
    const cleanPhotos = photos && photos.length ? photos : undefined;
    const snapshot = threads[id]?.messages || [];
    const mineMsg = msg('me', text || '', {
      photos: cleanPhotos,
      secret: secret && cleanPhotos ? true : undefined,
      revealed: secret && cleanPhotos ? false : undefined,
      time: clock(),
      ts: Date.now(),
    });
    patch(id, (t) => ({ messages: [...t.messages, mineMsg], typing: true, unread: 0, joined: true }));
    clearTimeout(timers.current[id]);
    timers.current[id] = setTimeout(async () => {
      const reply = await getReply(apiUrl, chat, text || '', cleanPhotos, snapshot);
      const replyMsg = msg('them', reply.text, {
        photos: reply.photos,
        secret: reply.secret ? true : undefined,
        revealed: reply.secret ? false : undefined,
        time: clock(),
        ts: Date.now(),
      });
      const isViewing = visibleChatRef.current === id;
      patch(id, (t) => ({
        messages: [...t.messages.map((m) => (m.from === 'me' ? { ...m, read: true } : m)), replyMsg],
        typing: false,
        unread: isViewing ? 0 : t.unread + 1,
      }));
      if (!isViewing && me.notify && !threads[id]?.muted) {
        showToast({ chatId: id, name: chat.name, img: chat.img, text: reply.text });
      }
    }, 950 + Math.random() * 650);
  }, [threads, apiUrl, patch, me.notify, showToast]);

  const clearThread = useCallback((id) => {
    clearTimeout(timers.current[id]);
    patch(id, () => ({ messages: [], typing: false, unread: 0 }));
  }, [patch]);

  const resetAll = useCallback(() => {
    Object.values(timers.current).forEach(clearTimeout);
    timers.current = {};
    setThreads(buildInitialThreads());
    setMe(DEFAULT_ME);
    setActiveId(null);
    setProfileId(null);
    setSavedFilter(null);
    setSavedFromChat(false);
    setTab('chats');
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
    showToast('Demo chats reset');
  }, [showToast]);

  const openSavedFromChat = useCallback((id) => {
    setSavedFilter(id);
    setSavedFromChat(true);
    setProfileId(null);
    setTab('saved');
  }, []);

  const backFromSaved = useCallback(() => {
    setTab('chats');
    setSavedFilter(null);
    setSavedFromChat(false);
  }, []);

  const selectTab = useCallback((key) => {
    setTab(key);
    setProfileId(null);
    if (key === 'saved') {
      setSavedFilter(null);
      setSavedFromChat(false);
    }
  }, []);

  const totalUnread = CATALOG.reduce(
    (sum, c) => sum + (threads[c.id]?.joined ? threads[c.id].unread : 0),
    0,
  );

  const value = {
    width, wide, dockProfile,
    tab, activeId, currentId, profileId, savedFilter, savedFromChat,
    me, apiUrl, threads, lightbox, toast, totalUnread,
    setMe, setApiUrl, setActiveId, setProfileId, setSavedFilter, setLightbox, setToast,
    openChat, send, clearThread, resetAll, openSavedFromChat, backFromSaved, selectTab,
    patch, editMsg, showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
