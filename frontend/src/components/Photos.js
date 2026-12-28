import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { s } from '../theme';

export default function Photos({ message, onReveal, onToggleSecret, onOpenImage }) {
  const photos = message.photos || [];
  const [front, back] = photos;
  const hidden = message.secret && !message.revealed;

  return (
    <View style={{ width: back ? 256 : 214 }}>
      <Pressable
        onPress={() => (hidden ? onReveal(message.id) : onOpenImage(front))}
        accessibilityRole="button"
        accessibilityLabel={hidden ? 'Reveal spoiler photo' : 'Open photo'}
        style={{ height: 192 }}
      >
        {!!back && (
          <Image
            source={{ uri: back }}
            blurRadius={hidden ? 12 : 0}
            resizeMode="cover"
            style={s.backPhoto}
          />
        )}
        <View style={s.frontPhoto}>
          <Image
            source={{ uri: front }}
            blurRadius={hidden ? 28 : 0}
            resizeMode="cover"
            style={StyleSheet.absoluteFill}
          />
          {hidden && (
            <View style={s.secret}>
              <View style={s.eye}><Feather name="eye" size={22} color="#fff" /></View>
              <Text style={s.secretTitle}>Spoiler Alert</Text>
              <Text style={s.secretSub}>Tap to reveal</Text>
            </View>
          )}
        </View>
      </Pressable>
      {!hidden && message.secret && (
        <Pressable
          onPress={() => onToggleSecret(message.id)}
          accessibilityRole="button"
          accessibilityLabel="Hide spoiler photo"
          style={s.hideSecretBtn}
        >
          <Feather name="eye-off" size={13} color="#fff" />
        </Pressable>
      )}
    </View>
  );
}
