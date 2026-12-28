import React from 'react';
import { Text, View } from 'react-native';
import { s } from '../theme';
import IconBtn from './IconBtn';

export default function ScreenHeader({ title, subtitle, onBack, right }) {
  return (
    <View style={s.header}>
      {onBack && <IconBtn name="chevron-left" label="Back" onPress={onBack} size={26} />}
      <View style={s.headerTitles}>
        <Text style={s.h1} numberOfLines={1}>{title}</Text>
        {!!subtitle && <Text style={s.sub} numberOfLines={1}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
}
