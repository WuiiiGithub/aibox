import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native';

const NATIVE_DRIVER = Platform.OS !== 'web';
const TAU = Math.PI * 2;
const STEPS = 48;

function radial(stops) {
  const body = stops.map(([pos, rgba]) => `${rgba} ${pos}%`).join(', ');
  return `radial-gradient(ellipse at center, ${body})`;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    let mounted = true;
    const mq = Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (mounted) setReduced(Boolean(v || (mq && mq.matches)));
      })
      .catch(() => {});

    const onChange = (e) => setReduced(Boolean(e.matches));
    if (mq && mq.addEventListener) mq.addEventListener('change', onChange);

    return () => {
      mounted = false;
      if (mq && mq.removeEventListener) mq.removeEventListener('change', onChange);
    };
  }, []);

  return reduced;
}

function useWave(duration, reduced) {
  const val = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduced) {
      val.setValue(0.25);
      return undefined;
    }
    val.setValue(0);
    const anim = Animated.loop(
      Animated.timing(val, {
        toValue: 1,
        duration,
        easing: Easing.linear,
        useNativeDriver: NATIVE_DRIVER,
      }),
    );
    anim.start();
    return () => anim.stop();
  }, [duration, reduced, val]);

  return val;
}

function periodicMap(t, fn) {
  const inputRange = [];
  for (let i = 0; i <= STEPS; i++) inputRange.push(i / STEPS);
  const outputRange = inputRange.map((u) => fn(u));
  return t.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
}

function GlowCloud({ width, height, t, bg, wRatio, hRatio, xAmp, yAmp, phase, rotAmp, opacityRange }) {
  const animStyle = useMemo(() => ({
    transform: [
      { translateX: periodicMap(t, (u) => xAmp * Math.sin(TAU * u + phase)) },
      { translateY: periodicMap(t, (u) => yAmp * Math.sin(TAU * 2 * u + phase * 1.3)) },
      { rotate: periodicMap(t, (u) => `${rotAmp * Math.sin(TAU * u + phase)}deg`) },
      { scale: periodicMap(t, (u) => 1 + 0.16 * Math.sin(TAU * u + phase + 0.8)) },
    ],
    opacity: periodicMap(t, (u) => opacityRange[0] + (opacityRange[1] - opacityRange[0]) * (0.5 + 0.5 * Math.sin(TAU * u + phase))),
  }), [t, xAmp, yAmp, phase, rotAmp, opacityRange]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: width * wRatio,
          height: height * hRatio,
          left: (width - width * wRatio) / 2,
          top: (height - height * hRatio) / 2,
          backgroundImage: bg,
        },
        animStyle,
      ]}
    />
  );
}

const PLUME_RAY_BG = radial([
  [0, 'rgba(150,255,110,0.94)'],
  [15, 'rgba(62,240,100,0.86)'],
  [28, 'rgba(40,215,125,0.52)'],
  [39, 'rgba(56,189,248,0.24)'],
  [50, 'rgba(167,139,250,0.22)'],
  [60, 'rgba(167,139,250,0)'],
  [100, 'rgba(167,139,250,0)'],
]);

const PLUME_CYAN_BG = radial([
  [0, 'rgba(130,250,215,0.78)'],
  [14, 'rgba(34,215,185,0.6)'],
  [28, 'rgba(45,190,220,0.4)'],
  [40, 'rgba(120,130,248,0.24)'],
  [50, 'rgba(167,139,250,0.12)'],
  [60, 'rgba(167,139,250,0)'],
  [100, 'rgba(167,139,250,0)'],
]);

function LightPlume({ width, height, t, x, bg, phase, heightScale }) {
  const style = useMemo(() => {
    const ph = phase;
    return {
      transform: [
        { translateY: periodicMap(t, (u) => (7.5 * Math.sin(TAU * u + ph) + 3 * Math.sin(TAU * 2 * u - ph)) * heightScale) },
        { translateX: periodicMap(t, (u) => 2.8 * Math.sin(TAU * u + ph * 0.6)) },
        { rotate: periodicMap(t, (u) => `${11 * Math.sin(TAU * u + ph + 0.5)}deg`) },
        { scaleY: periodicMap(t, (u) => 0.8 + 0.42 * (0.5 + 0.5 * Math.sin(TAU * u + ph - 1.1))) },
      ],
      opacity: periodicMap(t, (u) => 0.08 + 0.92 * Math.pow(0.5 + 0.5 * Math.sin(TAU * u + ph - 0.8), 2.2)),
    };
  }, [t, phase, heightScale]);

  const plumeW = width * 0.3;
  const plumeH = height * 0.86;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: x * width - plumeW / 2,
          top: (height - plumeH) / 2,
          width: plumeW,
          height: plumeH,
          backgroundImage: bg,
        },
        style,
      ]}
    />
  );
}

export default function AuroraBackdrop({ width, height, borderRadius }) {
  const reduced = useReducedMotion();
  const s = Math.min(width, height) / 60;

  const tGlowA = useWave(8200, reduced);
  const tGlowB = useWave(10600, reduced);
  const tPlumes1 = useWave(3900, reduced);
  const tPlumes2 = useWave(5300, reduced);
  const tStars = useWave(2800, reduced);

  const plumes = useMemo(() => {
    const list = [];
    for (let i = 0; i < 7; i++) {
      const x = 0.06 + (i / 6) * 0.88;
      list.push({
        key: i,
        x,
        bg: i % 3 === 1 ? PLUME_CYAN_BG : PLUME_RAY_BG,
        phase: i * 1.15 + (i % 2 === 0 ? 0 : 0.6),
        t: i % 2 === 0 ? tPlumes1 : tPlumes2,
        heightScale: s * 0.9,
      });
    }
    return list;
  }, [tPlumes1, tPlumes2, s]);

  const starTwinkleA = periodicMap(tStars, (u) => 0.15 + 0.7 * (0.5 + 0.5 * Math.sin(TAU * u + 0.4)));
  const starTwinkleB = periodicMap(tStars, (u) => 0.15 + 0.7 * (0.5 + 0.5 * Math.sin(TAU * 2 * u + 1.4)));
  const starTwinkleC = periodicMap(tStars, (u) => 0.12 + 0.6 * (0.5 + 0.5 * Math.cos(TAU * 3 * u + 2.1)));

  return (
    <View
      testID="aurora-backdrop"
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width,
        height,
        borderRadius,
        overflow: 'hidden',
        backgroundColor: '#071427',
        backgroundImage: 'linear-gradient(180deg, #071427 0%, #0B2138 48%, #0E3A44 100%)',
      }}
    >
      <GlowCloud
        width={width}
        height={height}
        t={tGlowA}
        bg={radial([
          [0, 'rgba(16,185,129,0.18)'],
          [34, 'rgba(16,185,129,0.1)'],
          [50, 'rgba(16,185,129,0.04)'],
          [60, 'rgba(16,185,129,0)'],
          [100, 'rgba(16,185,129,0)'],
        ])}
        wRatio={1.6}
        hRatio={1.0}
        xAmp={7 * s}
        yAmp={5 * s}
        phase={0.4}
        rotAmp={16}
        opacityRange={[0.4, 0.85]}
      />

      <GlowCloud
        width={width}
        height={height}
        t={tGlowB}
        bg={radial([
          [0, 'rgba(139,92,246,0.2)'],
          [34, 'rgba(56,189,248,0.1)'],
          [50, 'rgba(56,189,248,0.04)'],
          [60, 'rgba(56,189,248,0)'],
          [100, 'rgba(56,189,248,0)'],
        ])}
        wRatio={1.6}
        hRatio={1.05}
        xAmp={-8 * s}
        yAmp={-6 * s}
        phase={2.2}
        rotAmp={-14}
        opacityRange={[0.35, 0.8]}
      />

      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width,
          height,
          ...(Platform.OS === 'web' ? { filter: 'blur(1.2px)' } : null),
        }}
      >
        {plumes.map((p) => (
          <LightPlume
            key={p.key}
            width={width}
            height={height}
            t={p.t}
            x={p.x}
            bg={p.bg}
            phase={p.phase}
            heightScale={p.heightScale}
          />
        ))}
      </View>

      {[
        { x: 0.14, y: 0.11, r: 1.15, op: starTwinkleA },
        { x: 0.82, y: 0.09, r: 1, op: starTwinkleB },
        { x: 0.91, y: 0.26, r: 0.85, op: starTwinkleC },
        { x: 0.23, y: 0.24, r: 0.85, op: starTwinkleB },
      ].map((st, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: width * st.x,
            top: height * st.y,
            width: st.r * 2 * s,
            height: st.r * 2 * s,
            borderRadius: st.r * s,
            backgroundColor: '#E8FFF6',
            opacity: st.op,
          }}
        />
      ))}

      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width,
          height,
          borderRadius,
          borderWidth: 1,
          borderColor: 'rgba(110, 231, 183, 0.22)',
        }}
      />
    </View>
  );
}
