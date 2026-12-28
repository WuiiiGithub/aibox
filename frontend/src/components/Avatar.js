import React from 'react';
import { Image, View } from 'react-native';
import { C, s } from '../theme';

export default function Avatar({ img, size = 44, online, dot }) {
  return (
    <View style={{ width: size, height: size }}>
      <Image
        source={{ uri: img }}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: C.them }}
      />
      {dot && online && <View style={s.dot} />}
    </View>
  );
}
