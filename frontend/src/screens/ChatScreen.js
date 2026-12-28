import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import * as Clipboard from 'expo-clipboard';
import { C, s } from '../theme';
import { useApp } from '../context/AppContext';
import Avatar from '../components/Avatar';
import IconBtn from '../components/IconBtn';
import Bubble from '../components/Bubble';
import TypingBubble from '../components/TypingBubble';
import Composer from '../components/Composer';
import ActionSheet from '../components/ActionSheet';
import ConfirmDialog from '../components/ConfirmDialog';

export default function ChatScreen({ chat, thread, onBack }) {
  const {
    me, wide, editMsg, patch, clearThread, openSavedFromChat,
    setProfileId, setLightbox, showToast, send,
  } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [actionMenu, setActionMenu] = useState(null);
  const scroll = useRef(null);
  const toEnd = () => scroll.current?.scrollToEnd({ animated: true });

  const onSend = (text, photos, secret) => send(chat.id, text, photos, secret);
  const onReveal = (mid) => editMsg(chat.id, mid, () => ({ revealed: true }));
  const onToggleSecret = (mid) => editMsg(chat.id, mid, (m) => ({ revealed: !m.revealed }));
  const onOpenMenu = (m, anchor) => setActionMenu({ m, anchor });

  const copyMessage = async (m) => {
    try {
      await Clipboard.setStringAsync(m.text);
      showToast('Copied to clipboard');
    } catch {
      showToast('Unable to copy text on this device');
    }
  };

  const actionMsg = actionMenu?.m;
  const messageItems = actionMsg ? [
    {
      key: 'save',
      iconFamily: 'ionicons',
      icon: actionMsg.saved ? 'bookmark' : 'bookmark-outline',
      label: actionMsg.saved ? 'Remove from saved' : 'Save message',
      accessibilityLabel: 'Action toggle save',
      onPress: () => editMsg(chat.id, actionMsg.id, (m) => ({ saved: !m.saved })),
    },
    ...(actionMsg.text ? [{
      key: 'copy',
      icon: 'copy',
      label: 'Copy text',
      accessibilityLabel: 'Action copy',
      onPress: () => copyMessage(actionMsg),
    }] : []),
    ...(actionMsg.secret && actionMsg.photos?.length ? [{
      key: 'spoiler',
      icon: actionMsg.revealed ? 'eye-off' : 'eye',
      label: actionMsg.revealed ? 'Hide spoiler' : 'Reveal spoiler',
      accessibilityLabel: 'Action toggle spoiler',
      onPress: () => onToggleSecret(actionMsg.id),
    }] : []),
    {
      key: 'delete',
      icon: 'trash-2',
      label: 'Delete message',
      danger: true,
      accessibilityLabel: 'Action delete',
      onPress: () => patch(chat.id, (t) => ({ messages: t.messages.filter((m) => m.id !== actionMsg.id) })),
    },
  ] : [];

  const chatMenuItems = [
    {
      key: 'profile',
      icon: 'user',
      label: 'View profile',
      accessibilityLabel: 'Menu view profile',
      onPress: () => setProfileId(chat.id),
    },
    {
      key: 'mute',
      icon: thread.muted ? 'bell' : 'bell-off',
      label: thread.muted ? 'Unmute notifications' : 'Mute notifications',
      accessibilityLabel: 'Toggle mute from menu',
      onPress: () => patch(chat.id, (t) => ({ muted: !t.muted })),
    },
    {
      key: 'clear',
      icon: 'trash-2',
      label: 'Clear chat',
      danger: true,
      accessibilityLabel: 'Menu clear chat',
      onPress: () => setConfirmClear(true),
    },
  ];

  return (
    <KeyboardAvoidingView style={s.fill} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
      <View style={s.header}>
        {onBack && <IconBtn name="chevron-left" label="Back" onPress={onBack} size={26} />}
        <Pressable
          onPress={() => setProfileId(chat.id)}
          accessibilityRole="button"
          accessibilityLabel={`View ${chat.name} profile`}
          style={({ pressed }) => [s.person, pressed && { opacity: 0.7 }]}
        >
          <Avatar img={chat.img} size={48} online={chat.online} dot />
          <View style={{ flexShrink: 1, minWidth: 0 }}>
            <Text style={s.h2} numberOfLines={1}>{chat.name}</Text>
            <Text numberOfLines={1} style={[s.sub, thread.typing && { color: C.green }]}>
              {thread.typing ? 'typing…' : `${chat.role} • ${chat.online ? 'active' : 'away'}`}
            </Text>
          </View>
        </Pressable>
        <View style={s.headerActions}>
          {thread.muted && <Feather name="bell-off" size={16} color={C.muted} />}
          <IconBtn name="bookmark" label="Saved messages" onPress={() => openSavedFromChat(chat.id)} />
          <IconBtn name="more-vertical" label="Chat options" onPress={() => setMenuOpen(true)} />
        </View>
      </View>

      <ScrollView
        ref={scroll}
        onContentSizeChange={toEnd}
        onLayout={toEnd}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.messages}
      >
        <View style={s.dayPillWrap}><Text style={s.dayPill}>Today</Text></View>
        {thread.messages.length === 0 && !thread.typing && (
          <Text style={s.empty}>No messages yet. Say hello to {chat.name} 👋</Text>
        )}
        {thread.messages.map((m) => (
          <Bubble
            key={m.id}
            m={m}
            chat={chat}
            receipts={me.receipts}
            wide={wide}
            onOpenMenu={onOpenMenu}
            onReveal={onReveal}
            onToggleSecret={onToggleSecret}
            onOpenImage={(uri) => setLightbox(uri)}
          />
        ))}
        {thread.typing && <TypingBubble chat={chat} />}
      </ScrollView>

      <Composer chat={chat} onSend={onSend} />

      <ActionSheet
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        title={chat.name}
        items={chatMenuItems}
      />

      <ActionSheet
        visible={!!actionMenu}
        onClose={() => setActionMenu(null)}
        title={actionMsg ? (actionMsg.from === 'me' ? 'You' : chat.name) : undefined}
        previewText={actionMsg ? (actionMsg.text || (actionMsg.secret ? 'Spoiler Alert photo' : 'Photo message')) : undefined}
        anchor={actionMenu?.anchor}
        items={messageItems}
      />

      <ConfirmDialog
        visible={confirmClear}
        title="Clear chat?"
        body={`All messages with ${chat.name} will be removed from this device.`}
        confirmLabel="Clear chat"
        danger
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => { setConfirmClear(false); clearThread(chat.id); }}
      />
    </KeyboardAvoidingView>
  );
}
