import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { C, s } from '../theme';
import Avatar from './Avatar';

export default function TypingBubble({ chat }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((p) => (p + 1) % 3), 350);
    return () => clearInterval(id);
  }, []);
  return (
    <View style={s.line}>
      <Avatar img={chat.img} size={38} />
      <View style={[s.bubble, s.theirs, { paddingVertical: 14, paddingHorizontal: 18 }]}>
        <View style={{ flexDirection: 'row', gap: 5 }}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={{
                width: 7, height: 7, borderRadius: 4,
                backgroundColor: step === i ? C.ink : C.tick,
              }}
            />
          ))}
        </View>
      </View>
    </View>
  );
}
