import React from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { C, s } from '../theme';
import { byId, CATALOG } from '../data/catalog';
import { useApp } from '../context/AppContext';
import ScreenHeader from '../components/ScreenHeader';
import Avatar from '../components/Avatar';

export default function SavedScreen() {
  const {
    threads, savedFilter, savedFromChat, wide, editMsg, openChat, backFromSaved, selectTab, setSavedFilter,
  } = useApp();
  const filterChatId = savedFilter;
  const onBack = savedFromChat
    ? backFromSaved
    : (wide ? null : () => selectTab('chats'));

  const items = CATALOG.flatMap((c) =>
    threads[c.id].messages
      .filter((m) => m.saved && (!filterChatId || c.id === filterChatId))
      .map((m) => ({ c, m })))
    .sort((a, b) => (b.m.ts || 0) - (a.m.ts || 0));

  return (
    <View style={[s.fill, { backgroundColor: C.bg }]}>
      <ScreenHeader
        title={filterChatId ? `Saved • ${byId[filterChatId]?.name || ''}` : 'Saved'}
        subtitle={`${items.length} saved message${items.length === 1 ? '' : 's'}`}
        onBack={onBack}
        right={filterChatId ? (
          <Pressable onPress={() => setSavedFilter(null)} style={s.btnGhost} accessibilityRole="button" accessibilityLabel="Show all saved">
            <Text style={s.btnGhostText}>Show all</Text>
          </Pressable>
        ) : null}
      />
      <ScrollView contentContainerStyle={[s.page, { maxWidth: 720, width: '100%', alignSelf: 'center' }]}>
        {items.length === 0 && (
          <View style={s.card}>
            <Text style={s.empty}>Nothing saved here yet.</Text>
            <Text style={[s.sub, { textAlign: 'center' }]}>
              Right-click a message on desktop (or long-press on mobile) and choose “Save message”.
            </Text>
          </View>
        )}
        {items.map(({ c, m }) => (
          <View key={m.id} style={s.card}>
            <View style={[s.rowGap, { justifyContent: 'space-between', alignItems: 'flex-start' }]}>
              <Pressable
                onPress={() => openChat(c.id)}
                accessibilityRole="button"
                accessibilityLabel={`Open saved message from ${c.name}`}
                style={s.fill}
              >
                <View style={[s.rowGap, { justifyContent: 'flex-start' }]}>
                  <Avatar img={c.img} size={32} />
                  <View>
                    <Text style={s.name}>{m.from === 'me' ? 'You' : c.name}</Text>
                    <Text style={s.small}>in {c.name} • {m.time}</Text>
                  </View>
                </View>
                {!!m.text && <Text style={[s.msg, { marginTop: 10 }]}>{m.text}</Text>}
                {m.photos && (
                  <View style={[s.wrap, { marginTop: 10 }]}>
                    {m.photos.map((uri, i) => (
                      <Image key={uri + i} source={{ uri }} style={[s.thumbImg, { width: 72, height: 72 }]} />
                    ))}
                  </View>
                )}
              </Pressable>
              <Pressable
                onPress={() => editMsg(c.id, m.id, () => ({ saved: false }))}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Remove from saved"
                style={s.iconBtnSmall}
              >
                <Ionicons name="bookmark" size={19} color={C.ink} />
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
