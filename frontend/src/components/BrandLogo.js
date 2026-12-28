import React from 'react';
import { Image, View } from 'react-native';
import AuroraBackdrop from './AuroraBackdrop';

export default function BrandLogo({ size = 44, aurora = false, style }) {
  const logo = (
    <Image
      source={require('../../assets/logo-nobg.webp')}
      resizeMode="contain"
      style={[{ width: size, height: size }, !aurora && style]}
    />
  );

  if (!aurora) return logo;

  const box = size + 16;
  const borderRadius = Math.round(box * 0.3);
  return (
    <View
      style={[
        {
          width: box,
          height: box,
          borderRadius,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <AuroraBackdrop width={box} height={box} borderRadius={borderRadius} />
      {logo}
    </View>
  );
}
