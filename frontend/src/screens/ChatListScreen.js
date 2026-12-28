import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { C, inputReset, s } from '../theme';
import { CATALOG } from '../data/catalog';
import { useApp } from '../context/AppContext';
import ScreenHeader from '../components/ScreenHeader';
import IconBtn from '../components/IconBtn';
import Avatar from '../components/Avatar';

export default function ChatListScreen({ activeId, onOpen, onDiscover }) {
  const { threads } = useApp();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const query = q.trim().toLowerCase();

  const items = useMemo(() => CATALOG
    .filter((c) => threads[c.id]?.joined)
    .sort((a, b) => {
      const ta = threads[a.id].messages.slice(-1)[0]?.ts || 0;
      const tb = threads[b.id].messages.slice(-1)[0]?.ts || 0;
      if (tb !== ta) return tb - ta;
      return (threads[a.id].order ?? 0) - (threads[b.id].order ?? 0);
    })
    .filter((c) => c.name.toLowerCase().includes(query) || c.role.toLowerCase().includes(query))
    .filter((c) => (filter === 'unread' ? threads[c.id].unread > 0 : true)), [threads, query, filter]);

  const totalUnread = CATALOG.reduce(
    (sum, c) => sum + (threads[c.id]?.joined ? threads[c.id].unread : 0),
    0,
  );

  return (
    <View style={s.fill}>
      <ScreenHeader
        title="Chats"
        right={<IconBtn name="edit-2" label="Find people to chat with" onPress={onDiscover} />}
      />
      <View style={s.searchWrap}>
        <Feather name="search" size={17} color={C.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search chats"
          placeholderTextColor={C.muted}
          style={[s.searchInput, inputReset]}
        />
        {!!q && <IconBtn name="x" label="Clear search" onPress={() => setQ('')} size={16} color={C.muted} />}
      </View>
      <View style={s.filterRow}>
        <Pressable
          onPress={() => setFilter('all')}
          accessibilityRole="button"
          accessibilityLabel="Filter all chats"
          style={[s.pill, filter === 'all' && s.pillActive]}
        >
          <Text style={[s.pillText, filter === 'all' && s.pillTextActive]}>All</Text>
        </Pressable>
        <Pressable
          onPress={() => setFilter('unread')}
          accessibilityRole="button"
          accessibilityLabel="Filter unread chats"
          style={[s.pill, filter === 'unread' && s.pillActive]}
        >
          <Text style={[s.pillText, filter === 'unread' && s.pillTextActive]}>
            Unread{totalUnread > 0 ? ` (${totalUnread})` : ''}
          </Text>
        </Pressable>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 12 }}>
        {items.length === 0 && (
          <View style={s.emptyBox}>
            <Text style={s.empty}>
              {query ? 'No chat matches that search.' : filter === 'unread' ? 'You’re all caught up! No unread chats.' : 'No chats yet. Find someone in Discover.'}
            </Text>
            {!query && filter !== 'unread' && (
              <Pressable onPress={onDiscover} accessibilityRole="button" style={s.btnDark}>
                <Text style={s.btnDarkText}>Explore people</Text>
              </Pressable>
            )}
          </View>
        )}
        {items.map((c) => {
          const t = threads[c.id];
          const last = t.messages[t.messages.length - 1];
          const preview = t.typing
            ? 'typing…'
            : last
              ? last.text || (last.photos ? 'Photo' : 'Message')
              : 'Say hello 👋';
          return (
            <Pressable
              key={c.id}
              onPress={() => onOpen(c.id)}
              accessibilityRole="button"
              accessibilityLabel={`Open chat with ${c.name}`}
              style={({ pressed }) => [s.row, activeId === c.id && { backgroundColor: C.them }, pressed && { opacity: 0.8 }]}
            >
              <Avatar img={c.img} size={52} online={c.online} dot />
              <View style={s.fill}>
                <View style={s.rowBetween}>
                  <Text style={s.name} numberOfLines={1}>{c.name}</Text>
                  <View style={s.rowGap}>
                    {t.muted && <Feather name="bell-off" size={12} color={C.muted} />}
                    <Text style={[s.small, t.unread > 0 && { color: C.ink, fontWeight: '700' }]}>{last?.time}</Text>
                  </View>
                </View>
                <View style={[s.rowBetween, { marginTop: 3 }]}>
                  <Text numberOfLines={1} style={[s.sub, t.typing && { color: C.green, fontWeight: '600' }]}>
                    {last?.from === 'me' && !t.typing ? `You: ${preview}` : preview}
                  </Text>
                  {t.unread > 0 && <Text style={s.badge}>{t.unread}</Text>}
                </View>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
