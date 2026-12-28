import React, { useRef } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { C, s } from '../theme';
import Avatar from './Avatar';
import Photos from './Photos';

export default function Bubble({ m, chat, receipts, wide, onOpenMenu, onReveal, onToggleSecret, onOpenImage }) {
  const mine = m.from === 'me';
  const checksColor = receipts ? C.green : C.tick;
  const lastLongPressAt = useRef(0);

  const handleLongPress = () => {
    lastLongPressAt.current = Date.now();
    onOpenMenu(m, null);
  };

  const handleContextMenu = (e) => {
    if (Platform.OS !== 'web') return;
    if (e?.preventDefault) e.preventDefault();
    if (e?.stopPropagation) e.stopPropagation();
    const ne = e?.nativeEvent || e || {};
    if (ne.pointerType === 'touch' || Date.now() - lastLongPressAt.current < 900) return;
    const x = typeof ne.clientX === 'number' ? ne.clientX : e?.clientX;
    const y = typeof ne.clientY === 'number' ? ne.clientY : e?.clientY;
    onOpenMenu(m, typeof x === 'number' && typeof y === 'number' ? { x, y } : null);
  };

  return (
    <View style={[s.line, mine && { justifyContent: 'flex-end' }]}>
      {!mine && <Avatar img={chat.img} size={38} />}
      <Pressable
        tabIndex={-1}
        onLongPress={handleLongPress}
        delayLongPress={300}
        onContextMenu={handleContextMenu}
        accessibilityLabel="Message bubble"
        style={[s.bubbleCol, { maxWidth: wide ? '72%' : '80%', alignItems: mine ? 'flex-end' : 'flex-start' }]}
      >
        {!!m.photos?.length && (
          <View>
            <Photos
              message={m}
              onReveal={onReveal}
              onToggleSecret={onToggleSecret}
              onOpenImage={onOpenImage}
            />
            {!m.text && (
              <View style={[s.photoMeta, mine && { justifyContent: 'flex-end' }]}>
                {m.saved && <Ionicons name="bookmark" size={11} color={C.muted} />}
                <Text style={s.small}>{m.time}</Text>
                {mine && <Ionicons name="checkmark-done" size={15} color={checksColor} />}
              </View>
            )}
          </View>
        )}
        {!!m.text && (
          <View style={[s.bubble, mine ? s.mine : s.theirs]}>
            <Text style={s.msg}>{m.text}</Text>
            <View style={s.meta}>
              {m.saved && <Ionicons name="bookmark" size={12} color={C.muted} />}
              <Text style={s.small}>{m.time}</Text>
              {mine && <Ionicons name="checkmark-done" size={16} color={checksColor} />}
            </View>
          </View>
        )}
      </Pressable>
    </View>
  );
}
