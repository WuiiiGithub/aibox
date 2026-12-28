import React, { useEffect } from 'react';
import { Modal, Platform, StyleSheet, Text, View, Pressable } from 'react-native';
import { C, s } from '../theme';
import IconBtn from './IconBtn';

export default function ModalCard({ visible, onClose, title, children, maxWidth = 380 }) {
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

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss modal" />
        <View style={[s.modalCard, { maxWidth }]} dataSet={{ aiboxModal: '1' }}>
          {!!title && (
            <View style={s.modalHead}>
              <Text style={s.h2}>{title}</Text>
              <IconBtn name="x" label="Close" onPress={onClose} size={20} color={C.muted} />
            </View>
          )}
          {children}
        </View>
      </View>
    </Modal>
  );
}
