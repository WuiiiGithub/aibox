import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { C, s } from '../theme';
import { NAV_ITEMS } from '../data/catalog';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';
import BrandLogo from './BrandLogo';

export default function NavigationRail() {
  const { tab, selectTab, totalUnread, me } = useApp();

  return (
    <View style={s.rail}>
      <Pressable
        onPress={() => selectTab('chats')}
        accessibilityRole="button"
        accessibilityLabel="AI Box home"
        style={({ pressed }) => [s.logoMark, pressed && { opacity: 0.88 }]}
      >
        <BrandLogo size={44} aurora />
      </Pressable>
      <View style={s.railNav}>
        {NAV_ITEMS.map(([key, icon, label]) => {
          const active = tab === key;
          return (
            <Pressable
              key={key}
              onPress={() => selectTab(key)}
              accessibilityRole="button"
              accessibilityLabel={`${label} tab`}
              style={({ pressed }) => [s.railBtn, active && s.railBtnActive, pressed && { opacity: 0.7 }]}
            >
              <View>
                <Feather name={icon} size={22} color={active ? C.ink : C.muted} />
                {key === 'chats' && totalUnread > 0 && (
                  <View style={s.railBadge}><Text style={s.railBadgeText}>{totalUnread > 99 ? '99+' : totalUnread}</Text></View>
                )}
              </View>
              <Text style={[s.railLabel, active && { color: C.ink, fontWeight: '700' }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable onPress={() => selectTab('me')} accessibilityRole="button" accessibilityLabel="My profile">
        <Avatar img={me.img} size={40} />
      </Pressable>
    </View>
  );
}
