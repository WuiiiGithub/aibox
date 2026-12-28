import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import * as ImagePicker from 'expo-image-picker';
import { C, inputReset, s } from '../theme';
import { photo } from '../data/catalog';
import { useApp } from '../context/AppContext';
import IconBtn from './IconBtn';
import ActionSheet from './ActionSheet';

export default function Composer({ chat, onSend }) {
  const { showToast } = useApp();
  const [text, setText] = useState('');
  const [attachOpen, setAttachOpen] = useState(false);

  const send = () => {
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  };

  const sendSample = (isSecret) => {
    const uri = photo(`${isSecret ? 'secret' : 'cam'}-${Date.now()}`);
    const photos = isSecret ? [uri, photo(`stack-${Date.now()}`)] : [uri];
    onSend('', photos, isSecret);
  };

  const pickFromLibrary = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showToast('Allow photo library access to share photos');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
      if (!res.canceled && res.assets?.[0]?.uri) {
        onSend('', [res.assets[0].uri], false);
      }
    } catch {
      showToast('Could not open photo library');
    }
  };

  const attachItems = [
    {
      key: 'library',
      icon: 'image',
      label: 'Photo from library',
      sublabel: 'Pick an image from your device',
      accessibilityLabel: 'Attach from library',
      onPress: pickFromLibrary,
    },
    {
      key: 'sample',
      icon: 'camera',
      label: 'Send a sample photo',
      sublabel: 'Share a snapshot right away',
      accessibilityLabel: 'Send sample photo',
      onPress: () => sendSample(false),
    },
    {
      key: 'spoiler',
      icon: 'lock',
      label: 'Send a Spoiler Alert',
      sublabel: `Blurred until ${chat.name} taps to reveal`,
      accessibilityLabel: 'Send secret photo',
      onPress: () => sendSample(true),
    },
  ];

  return (
    <>
      <View style={s.promptsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.promptsRow} keyboardShouldPersistTaps="always">
          {chat.prompts.map((p) => (
            <Pressable
              key={p}
              onPress={() => onSend(p)}
              accessibilityRole="button"
              style={s.promptChip}
            >
              <Text style={s.promptText}>{p}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={s.composer}>
        <View style={s.inputWrap}>
          <IconBtn name="plus-circle" label="Attach photo" color={C.muted} onPress={() => setAttachOpen(true)} />
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={send}
            blurOnSubmit={false}
            returnKeyType="send"
            placeholder="Type a message..."
            placeholderTextColor="#6B766D"
            style={[s.input, inputReset]}
          />
        </View>
        <Pressable
          onPress={send}
          accessibilityRole="button"
          accessibilityLabel="Send"
          style={({ pressed }) => [s.send, !text.trim() && { opacity: 0.45 }, pressed && { transform: [{ scale: 0.96 }] }]}
        >
          <Feather name="send" size={22} color="#fff" />
        </Pressable>
      </View>

      <ActionSheet
        visible={attachOpen}
        onClose={() => setAttachOpen(false)}
        title="Share a photo"
        items={attachItems}
      />
    </>
  );
}
