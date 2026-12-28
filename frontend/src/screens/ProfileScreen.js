import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { C, s } from '../theme';
import { useApp } from '../context/AppContext';
import ScreenHeader from '../components/ScreenHeader';
import Avatar from '../components/Avatar';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ProfileScreen({ chat, onBack }) {
  const { threads, openChat, patch, clearThread, setLightbox } = useApp();
  const thread = threads[chat.id];
  const [confirm, setConfirm] = useState(false);

  const shared = thread.messages
    .filter((m) => m.photos && (!m.secret || m.revealed))
    .flatMap((m) => m.photos);
  const stats = [
    ['Messages', thread.messages.length],
    ['Photos', shared.length],
    ['Saved', thread.messages.filter((m) => m.saved).length],
  ];

  return (
    <View style={[s.fill, { backgroundColor: C.bg }]}>
      <ScreenHeader title="Profile" onBack={onBack} />
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <View style={s.profileHero}>
          <Avatar img={chat.img} size={124} online={chat.online} dot />
          <Text style={s.h1}>{chat.name}</Text>
          <Text style={s.sub}>{chat.role}</Text>
          <View style={s.statusPill}>
            <View style={[s.miniDot, { backgroundColor: chat.online ? C.green : C.muted }]} />
            <Text style={s.small}>{chat.online ? 'Active now' : 'Away'}</Text>
          </View>
          <Text style={[s.msg, { textAlign: 'center', marginTop: 4 }]}>{chat.bio}</Text>
          {!thread.joined && (
            <Pressable onPress={() => openChat(chat.id)} accessibilityRole="button" style={[s.btnDark, { marginTop: 12, paddingHorizontal: 28 }]}>
              <Text style={s.btnDarkText}>Message {chat.name}</Text>
            </Pressable>
          )}
        </View>

        <View style={[s.card, s.statsCard]}>
          {stats.map(([label, n]) => (
            <View key={label} style={{ flex: 1, alignItems: 'center' }}>
              <Text style={s.h2}>{n}</Text>
              <Text style={s.small}>{label}</Text>
            </View>
          ))}
        </View>

        <Text style={s.h2}>Likes</Text>
        <View style={s.wrap}>
          {chat.likes.map((l) => <Text key={l} style={s.chip}>{l}</Text>)}
        </View>

        <Text style={s.h2}>Shared photos</Text>
        {shared.length === 0 ? (
          <Text style={s.sub}>Photos you open in this chat appear here.</Text>
        ) : (
          <View style={s.photoGrid}>
            {shared.map((uri, i) => (
              <Pressable
                key={uri + i}
                onPress={() => setLightbox(uri)}
                accessibilityRole="button"
                accessibilityLabel={`Shared photo ${i + 1}`}
                style={s.thumbWrap}
              >
                <Image source={{ uri }} style={s.thumbImg} resizeMode="cover" />
              </Pressable>
            ))}
          </View>
        )}

        {thread.joined && (
          <>
            <View style={s.settingCard}>
              <View style={s.settingRow}>
                <View style={s.fill}>
                  <Text style={s.name}>Mute notifications</Text>
                  <Text style={s.small}>Silence alerts from this chat</Text>
                </View>
                <Switch
                  value={thread.muted}
                  onValueChange={(v) => patch(chat.id, () => ({ muted: v }))}
                  trackColor={{ true: C.green, false: C.line }}
                  thumbColor="#fff"
                />
              </View>
            </View>
            <Pressable style={s.dangerCard} onPress={() => setConfirm(true)} accessibilityRole="button" accessibilityLabel="Clear chat from profile">
              <Text style={{ color: C.danger, textAlign: 'center', fontWeight: '600' }}>Clear chat</Text>
            </Pressable>
          </>
        )}
      </ScrollView>

      <ConfirmDialog
        visible={confirm}
        title="Clear chat?"
        body={`This will permanently remove your conversation with ${chat.name}.`}
        confirmLabel="Clear chat"
        danger
        onCancel={() => setConfirm(false)}
        onConfirm={() => { setConfirm(false); clearThread(chat.id); }}
      />
    </View>
  );
}
