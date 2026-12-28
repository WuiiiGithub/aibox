import React, { useEffect } from 'react';
import { Image, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { s } from '../theme';

export default function LightboxModal({ uri, onClose }) {
  useEffect(() => {
    if (!uri || Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [uri, onClose]);

  return (
    <Modal visible={!!uri} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.lightboxBg} dataSet={{ aiboxModal: '1' }}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Dismiss photo" />
        {!!uri && <Image source={{ uri }} style={s.lightboxImg} resizeMode="contain" pointerEvents="none" />}
        <Pressable onPress={onClose} style={s.lightboxClose} accessibilityRole="button" accessibilityLabel="Close photo">
          <Feather name="x" size={24} color="#fff" />
        </Pressable>
      </View>
    </Modal>
  );
}
