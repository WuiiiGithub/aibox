import React from 'react';
import { Pressable } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { C, s } from '../theme';

export default function IconBtn({ name, onPress, label, color = C.ink, size = 22, bg }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [s.iconBtn, bg && { backgroundColor: bg }, pressed && { opacity: 0.55 }]}
    >
      <Feather name={name} size={size} color={color} />
    </Pressable>
  );
}
