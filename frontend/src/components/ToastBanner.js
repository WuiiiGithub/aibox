import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { C, s } from '../theme';
import Avatar from './Avatar';

export default function ToastBanner({ toast, onPress, onDismiss }) {
  if (!toast) return null;
  if (toast.info) {
    return (
      <Pressable
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel="Dismiss notification"
        style={s.toast}
      >
        <Feather name="check-circle" size={20} color={C.them} />
        <View style={s.fill}>
          <Text style={s.toastTitle}>{toast.text}</Text>
        </View>
      </Pressable>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`New message from ${toast.name}`}
      style={s.toast}
    >
      <Avatar img={toast.img} size={38} />
      <View style={s.fill}>
        <Text style={s.toastTitle} numberOfLines={1}>{toast.name}</Text>
        <Text style={s.toastBody} numberOfLines={1}>{toast.text}</Text>
      </View>
    </Pressable>
  );
}
