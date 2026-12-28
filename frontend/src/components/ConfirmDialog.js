import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { C, s } from '../theme';
import ModalCard from './ModalCard';

export default function ConfirmDialog({ visible, title, body, confirmLabel = 'Confirm', danger, onConfirm, onCancel }) {
  return (
    <ModalCard visible={visible} onClose={onCancel} title={title} maxWidth={360}>
      <Text style={[s.msg, { marginBottom: 20 }]}>{body}</Text>
      <View style={s.rowEnd}>
        <Pressable onPress={onCancel} accessibilityRole="button" accessibilityLabel="Cancel" style={s.btnGhost}>
          <Text style={s.btnGhostText}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={onConfirm}
          accessibilityRole="button"
          accessibilityLabel={confirmLabel}
          style={[s.btnDark, danger && { backgroundColor: C.danger }]}
        >
          <Text style={s.btnDarkText}>{confirmLabel}</Text>
        </Pressable>
      </View>
    </ModalCard>
  );
}
