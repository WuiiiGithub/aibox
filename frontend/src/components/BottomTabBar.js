import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { C, s } from '../theme';
import { NAV_ITEMS } from '../data/catalog';
import { useApp } from '../context/AppContext';

export default function BottomTabBar() {
  const { tab, selectTab, totalUnread } = useApp();

  return (
    <View style={s.tabs}>
      {NAV_ITEMS.map(([key, icon, label]) => {
        const active = tab === key;
        return (
          <Pressable
            key={key}
            onPress={() => selectTab(key)}
            accessibilityRole="button"
            accessibilityLabel={`${label} tab`}
            style={s.tab}
          >
            <View>
              <Feather name={icon} size={22} color={active ? C.ink : C.muted} />
              {key === 'chats' && totalUnread > 0 && (
                <View style={s.railBadge}><Text style={s.railBadgeText}>{totalUnread > 99 ? '99+' : totalUnread}</Text></View>
              )}
            </View>
            <Text style={[s.small, active && { color: C.ink, fontWeight: '700' }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
