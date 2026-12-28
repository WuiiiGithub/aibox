import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { C, inputReset, s } from '../theme';
import { CATALOG } from '../data/catalog';
import { useApp } from '../context/AppContext';
import ScreenHeader from '../components/ScreenHeader';
import IconBtn from '../components/IconBtn';
import Avatar from '../components/Avatar';
import BrandLogo from '../components/BrandLogo';

export default function DiscoverScreen() {
  const { threads, width, openChat, setProfileId } = useApp();
  const [q, setQ] = useState('');
  const [tag, setTag] = useState('All');
  const [onlyNew, setOnlyNew] = useState(false);
  const tags = ['All', ...Array.from(new Set(CATALOG.map((c) => c.tag)))];
  const query = q.trim().toLowerCase();
  const shown = CATALOG.filter((c) =>
    (tag === 'All' || c.tag === tag) &&
    (!onlyNew || !threads[c.id].joined) &&
    (!query || c.name.toLowerCase().includes(query) || c.role.toLowerCase().includes(query) || c.likes.some((l) => l.toLowerCase().includes(query))));
  const cardWidth = width >= 1180 ? '31.6%' : width >= 760 ? '48.5%' : '100%';

  return (
    <View style={[s.fill, { backgroundColor: C.bg }]}>
      <ScreenHeader
        title="Discover"
        subtitle="Find new chats and companions around you"
        right={<BrandLogo size={40} />}
      />
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <View style={[s.searchWrap, { margin: 0 }]}>
          <Feather name="search" size={17} color={C.muted} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search by name, vibe or interest"
            placeholderTextColor={C.muted}
            style={[s.searchInput, inputReset]}
          />
          {!!q && <IconBtn name="x" label="Clear" onPress={() => setQ('')} size={16} color={C.muted} />}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.wrap}>
          {tags.map((t) => (
            <Pressable
              key={t}
              onPress={() => setTag(t)}
              accessibilityRole="button"
              style={[s.pill, tag === t && s.pillActive]}
            >
              <Text style={[s.pillText, tag === t && s.pillTextActive]}>{t}</Text>
            </Pressable>
          ))}
          <Pressable onPress={() => setOnlyNew((v) => !v)} accessibilityRole="button" style={[s.pill, onlyNew && s.pillActive]}>
            <Text style={[s.pillText, onlyNew && s.pillTextActive]}>Only new to me</Text>
          </Pressable>
        </ScrollView>

        {shown.length === 0 && <Text style={s.empty}>No one matches those filters right now.</Text>}

        <View style={s.gridRow}>
          {shown.map((c) => {
            const joined = threads[c.id].joined;
            return (
              <View key={c.id} style={[s.personCard, { width: cardWidth }]}>
                <Pressable onPress={() => setProfileId(c.id)} accessibilityRole="button" accessibilityLabel={`Open ${c.name} card`} style={s.personCardTop}>
                  <Avatar img={c.img} size={62} online={c.online} dot />
                  <View style={s.fill}>
                    <Text style={s.h2} numberOfLines={1}>{c.name}</Text>
                    <Text style={s.sub} numberOfLines={1}>{c.role}</Text>
                    <View style={[s.rowGap, { marginTop: 4, justifyContent: 'flex-start' }]}>
                      <View style={[s.miniDot, { backgroundColor: c.online ? C.green : C.muted }]} />
                      <Text style={s.small}>{c.online ? 'Active now' : 'Away'}</Text>
                    </View>
                  </View>
                </Pressable>
                <Text style={[s.msg, { fontSize: 14, lineHeight: 20, minHeight: 40 }]} numberOfLines={2}>{c.bio}</Text>
                <View style={s.wrap}>
                  {c.likes.slice(0, 3).map((l) => <Text key={l} style={s.chipSmall}>{l}</Text>)}
                </View>
                <View style={[s.rowGap, { marginTop: 4 }]}>
                  <Pressable
                    onPress={() => openChat(c.id)}
                    accessibilityRole="button"
                    accessibilityLabel={joined ? `Open chat with ${c.name}` : `Start chat with ${c.name}`}
                    style={[s.btnDark, s.fill, { paddingHorizontal: 10 }]}
                  >
                    <Text style={s.btnDarkText} numberOfLines={1}>{joined ? 'Open chat' : 'Message'}</Text>
                  </Pressable>
                  <Pressable onPress={() => setProfileId(c.id)} accessibilityRole="button" accessibilityLabel={`View profile of ${c.name}`} style={s.btnGhost}>
                    <Text style={s.btnGhostText}>Profile</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}
