import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { C, inputReset, s } from '../theme';
import { avatar, AVATAR_PRESETS } from '../data/catalog';
import { CHAT_ENDPOINT, DEFAULT_API_URL, pingBackend } from '../services/chat';
import { useApp } from '../context/AppContext';
import ScreenHeader from '../components/ScreenHeader';
import Avatar from '../components/Avatar';
import BrandLogo from '../components/BrandLogo';
import ModalCard from '../components/ModalCard';
import ConfirmDialog from '../components/ConfirmDialog';

export default function MeScreen() {
  const { me, setMe, apiUrl, setApiUrl, resetAll, showToast } = useApp();
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [ping, setPing] = useState({ status: 'checking' });
  const firstRun = useRef(true);

  const runPing = useCallback(async () => {
    setPing({ status: 'checking' });
    const res = await pingBackend(apiUrl);
    setPing(res.ok ? { status: 'ok', detail: res.detail, ms: res.ms } : { status: 'err', detail: res.detail });
  }, [apiUrl]);

  useEffect(() => {
    const delay = firstRun.current ? 0 : 700;
    firstRun.current = false;
    const t = setTimeout(runPing, delay);
    return () => clearTimeout(t);
  }, [runPing]);

  const set = (key) => (value) => setMe((p) => ({ ...p, [key]: value }));

  const pickAvatar = async () => {
    setAvatarOpen(false);
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return;
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
      if (!res.canceled && res.assets?.[0]?.uri) setMe((p) => ({ ...p, img: res.assets[0].uri }));
    } catch {
      showToast('Could not open photo library');
    }
  };

  return (
    <View style={[s.fill, { backgroundColor: C.bg }]}>
      <ScreenHeader title="My profile" subtitle="You, your preferences and your server" />
      <ScrollView contentContainerStyle={[s.page, { maxWidth: 600, width: '100%', alignSelf: 'center' }]} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center', gap: 10, marginBottom: 4 }}>
          <Pressable onPress={() => setAvatarOpen(true)} accessibilityRole="button" accessibilityLabel="Change avatar">
            <Avatar img={me.img} size={112} />
          </Pressable>
          <Pressable onPress={() => setAvatarOpen(true)} accessibilityRole="button" style={s.btnGhost}>
            <Text style={s.btnGhostText}>Change avatar</Text>
          </Pressable>
        </View>

        <View style={s.card}>
          <Text style={s.label}>Your name</Text>
          <TextInput value={me.name} onChangeText={set('name')} style={[s.fieldInput, inputReset]} placeholder="Your name" placeholderTextColor={C.muted} />
          <Text style={[s.label, { marginTop: 12 }]}>About you</Text>
          <TextInput value={me.about} onChangeText={set('about')} style={[s.fieldInput, inputReset]} placeholder="Tell people about you" placeholderTextColor={C.muted} />
        </View>

        <View style={s.card}>
          {[
            ['notify', 'Notifications', 'Get alerts for new messages'],
            ['receipts', 'Green read receipts', 'Show green double-checks on read messages'],
          ].map(([key, label, desc], idx) => (
            <View key={key} style={[s.settingRow, idx > 0 && { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 12, marginTop: 4 }]}>
              <View style={s.fill}>
                <Text style={s.name}>{label}</Text>
                <Text style={s.small}>{desc}</Text>
              </View>
              <Switch value={!!me[key]} onValueChange={set(key)} trackColor={{ true: C.green, false: C.line }} thumbColor="#fff" />
            </View>
          ))}
        </View>

        <View style={s.card}>
          <Text style={s.h2}>Backend connection</Text>
          <Text style={[s.small, { marginTop: 2, marginBottom: 10 }]}>
            Your FastAPI server (POST {CHAT_ENDPOINT} for replies). Chats fall back to built-in replies while offline.
          </Text>
          <TextInput
            value={apiUrl}
            onChangeText={setApiUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            placeholder={DEFAULT_API_URL}
            placeholderTextColor={C.muted}
            style={[s.fieldInput, inputReset, { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }]}
          />
          <View style={[s.rowBetween, { marginTop: 12, flexWrap: 'wrap', gap: 10 }]}>
            <View style={[s.rowGap, { justifyContent: 'flex-start' }]}>
              <View style={[s.miniDot, {
                backgroundColor: ping.status === 'ok' ? C.green : ping.status === 'err' ? C.danger : C.amber,
              }]} />
              <Text style={[s.small, { color: C.ink }]} numberOfLines={2}>
                {ping.status === 'checking' ? 'Checking server…' : ping.status === 'ok' ? `Connected — ${ping.detail} (${ping.ms}ms)` : `Offline (${ping.detail}) — using demo replies`}
              </Text>
            </View>
            <Pressable
              onPress={runPing}
              style={s.btnGhost}
              disabled={ping.status === 'checking'}
              accessibilityRole="button"
              accessibilityLabel="Ping server"
            >
              <Text style={s.btnGhostText}>{ping.status === 'checking' ? 'Pinging…' : 'Ping server'}</Text>
            </Pressable>
          </View>
        </View>

        <View style={s.brandCard}>
          <BrandLogo size={56} />
          <View style={s.fill}>
            <Text style={s.h2}>AI Box</Text>
            <Text style={s.sub}>Chats, companions and Spoiler Alert photos</Text>
          </View>
          <Text style={s.small}>v1.0.0</Text>
        </View>

        <Pressable
          style={s.dangerCard}
          onPress={() => setResetOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Reset demo data"
        >
          <Text style={{ color: C.danger, textAlign: 'center', fontWeight: '600' }}>Reset demo chats</Text>
        </Pressable>
      </ScrollView>

      <ModalCard visible={avatarOpen} onClose={() => setAvatarOpen(false)} title="Choose your avatar">
        <View style={[s.wrap, { justifyContent: 'space-between' }]}>
          {AVATAR_PRESETS.map((n) => (
            <Pressable
              key={n}
              onPress={() => { setMe((p) => ({ ...p, img: avatar(n) })); setAvatarOpen(false); }}
              accessibilityRole="button"
              accessibilityLabel={`Avatar preset ${n}`}
              style={{ padding: 4 }}
            >
              <Image source={{ uri: avatar(n) }} style={{ width: 60, height: 60, borderRadius: 30 }} />
            </Pressable>
          ))}
        </View>
        <Pressable style={[s.btnDark, { marginTop: 16 }]} onPress={pickAvatar} accessibilityRole="button" accessibilityLabel="Upload avatar photo">
          <Text style={s.btnDarkText}>Upload a photo</Text>
        </Pressable>
      </ModalCard>

      <ConfirmDialog
        visible={resetOpen}
        title="Reset demo chats?"
        body="This restores all demo conversations, profiles and saved items to their original state."
        confirmLabel="Reset data"
        danger
        onCancel={() => setResetOpen(false)}
        onConfirm={() => { setResetOpen(false); resetAll(); }}
      />
    </View>
  );
}
