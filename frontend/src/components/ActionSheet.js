import React, { useEffect, useRef } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import { C, s } from '../theme';

function renderIcon(item) {
  const color = item.danger ? C.danger : C.ink;
  const Icon = item.iconFamily === 'ionicons' ? Ionicons : Feather;
  return (
    <View style={[s.sheetIcon, { width: 36, height: 36, borderRadius: 11 }, item.danger && { backgroundColor: '#FBEAE8' }, item.iconBg ? { backgroundColor: item.iconBg } : null]}>
      <Icon name={item.icon} size={18} color={color} />
    </View>
  );
}

export default function ActionSheet({ visible, onClose, title, previewText, anchor, items = [] }) {
  const { width: winW, height: winH } = useWindowDimensions();
  const popover = !!anchor;
  const openedAtRef = useRef(0);

  useEffect(() => {
    if (visible) openedAtRef.current = Date.now();
  }, [visible]);

  const menuW = Math.min(264, winW - 16);
  const estH = (title ? 42 : 0) + (previewText ? 48 : 0) + items.length * 56 + (popover ? 14 : 72);
  const left = popover ? Math.max(8, Math.min(anchor.x, winW - menuW - 8)) : 0;
  const top = popover ? Math.max(8, Math.min(anchor.y, winH - estH - 8)) : 0;

  useEffect(() => {
    if (!visible || Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [visible, onClose]);

  const handleBackdropPress = () => {
    if (Date.now() - openedAtRef.current < 350) return;
    onClose();
  };

  const handleBackdropContextMenu = (e) => {
    if (Platform.OS !== 'web') return;
    e?.preventDefault?.();
    e?.stopPropagation?.();
    if (Date.now() - openedAtRef.current < 350) return;
    onClose();
  };

  const onItemPress = (item) => {
    onClose();
    item.onPress?.();
  };

  return (
    <Modal visible={visible} transparent animationType={popover ? 'fade' : 'slide'} onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: popover ? C.popoverBackdrop : C.darkOverlay, justifyContent: popover ? 'flex-start' : 'flex-end' }}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleBackdropPress}
          onContextMenu={handleBackdropContextMenu}
          accessibilityLabel="Dismiss menu"
        />
        {popover ? (
          <View
            style={[s.popoverCard, { position: 'absolute', left, top, width: menuW }]}
            dataSet={{ aiboxModal: '1' }}
            onContextMenu={(e) => { e?.preventDefault?.(); }}
          >
            {!!title && (
              <Text style={[s.small, { paddingHorizontal: 10, paddingTop: 6, paddingBottom: 4, fontWeight: '700' }]} numberOfLines={1}>
                {title}
              </Text>
            )}
            {!!previewText && (
              <View style={[s.bubble, s.theirs, { alignSelf: 'stretch', marginHorizontal: 6, marginBottom: 6, paddingVertical: 8, paddingHorizontal: 12 }]}>
                <Text style={[s.msg, { fontSize: 13.5, lineHeight: 19 }]} numberOfLines={2}>{previewText}</Text>
              </View>
            )}
            {items.map((item) => (
              <Pressable
                key={item.key}
                onPress={() => onItemPress(item)}
                accessibilityRole="button"
                accessibilityLabel={item.accessibilityLabel || item.label}
                style={({ pressed }) => [s.sheetMenuRow, pressed && { backgroundColor: C.panel }]}
              >
                {renderIcon(item)}
                <View style={s.fill}>
                  <Text style={[s.name, { fontSize: 14.5 }, item.danger && { color: C.danger }]} numberOfLines={1}>{item.label}</Text>
                  {!!item.sublabel && <Text style={s.small} numberOfLines={1}>{item.sublabel}</Text>}
                </View>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={[s.sheetCard, { marginBottom: 12, marginHorizontal: 10, width: Math.min(winW - 20, 520) }]} dataSet={{ aiboxModal: '1' }}>
            {!!title && (
              <View style={[s.rowBetween, { paddingHorizontal: 6, paddingTop: 2 }]}>
                <Text style={s.h2} numberOfLines={1}>{title}</Text>
              </View>
            )}
            {!!previewText && (
              <View style={[s.bubble, s.theirs, { alignSelf: 'stretch', marginHorizontal: 4, marginBottom: 4 }]}>
                <Text style={[s.msg, { fontSize: 14 }]} numberOfLines={2}>{previewText}</Text>
              </View>
            )}
            <View style={{ gap: 2 }}>
              {items.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => onItemPress(item)}
                  accessibilityRole="button"
                  accessibilityLabel={item.accessibilityLabel || item.label}
                  style={({ pressed }) => [s.sheetMenuRow, pressed && { backgroundColor: C.panel }]}
                >
                  {renderIcon(item)}
                  <View style={s.fill}>
                    <Text style={[s.name, item.danger && { color: C.danger }]} numberOfLines={1}>{item.label}</Text>
                    {!!item.sublabel && <Text style={s.small} numberOfLines={2}>{item.sublabel}</Text>}
                  </View>
                </Pressable>
              ))}
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close menu"
              style={[s.btnGhost, { marginTop: 6, backgroundColor: C.panel }]}
            >
              <Text style={s.btnGhostText}>Cancel</Text>
            </Pressable>
          </View>
        )}
      </View>
    </Modal>
  );
}
