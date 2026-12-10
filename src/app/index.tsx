import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Wheel } from '@/components/wheel';
import { type Food, pickRandomFoods } from '@/data/foods';
import { theme } from '@/theme';

const SLICES = 8;
const SPIN_MS = 4500;

const tick = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync();
};

export default function HomeScreen() {
  const { width, height } = useWindowDimensions();
  const wheelSize = Math.min(width - 40, height * 0.48, 420);

  // A fresh set of dishes every time the app opens.
  const [foods, setFoods] = useState<Food[]>(() => pickRandomFoods(SLICES));
  const [result, setResult] = useState<Food | null>(null);
  const [spinning, setSpinning] = useState(false);
  const rotation = useSharedValue(0);
  const step = 360 / foods.length;

  // A light tick each time a slice passes the pointer.
  useAnimatedReaction(
    () => Math.floor((rotation.value + step / 2) / step),
    (current, previous) => {
      if (previous !== null && current !== previous) scheduleOnRN(tick);
    },
  );

  const finish = useCallback((food: Food) => {
    setResult(food);
    setSpinning(false);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Decide the winner first, then turn the wheel so that slice stops under the pointer.
    const winner = Math.floor(Math.random() * foods.length);
    const jitter = (Math.random() - 0.5) * step * 0.7;
    const current = rotation.value;
    const landing = (((-(winner + 0.5) * step - current) % 360) + 360) % 360;
    const target = current + 360 * 6 + landing + jitter;

    rotation.value = withTiming(
      target,
      { duration: SPIN_MS, easing: Easing.bezier(0.12, 0.8, 0.2, 1) },
      (done) => {
        if (done) scheduleOnRN(finish, foods[winner]);
      },
    );
  };

  const shuffle = () => {
    if (spinning) return;
    setResult(null);
    setFoods(pickRandomFoods(SLICES));
  };

  return (
    <LinearGradient
      colors={[theme.backgroundTop, theme.backgroundBottom]}
      style={styles.fill}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.title}>What should we eat?</Text>
          <Text style={styles.subtitle}>Spin the wheel and let fate decide.</Text>
        </View>

        <Wheel foods={foods} size={wheelSize} rotation={rotation} />

        <View style={styles.resultArea}>
          {result ? (
            <Animated.View entering={FadeInDown.springify()} style={styles.resultCard}>
              <Text style={styles.resultEmoji}>{result.emoji}</Text>
              <View>
                <Text style={styles.resultLabel}>Tonight it&apos;s</Text>
                <Text style={styles.resultName}>{result.name}</Text>
              </View>
            </Animated.View>
          ) : (
            <Text style={styles.hint}>{spinning ? 'Spinning…' : 'Tap spin when you’re hungry'}</Text>
          )}
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={spin}
            disabled={spinning}
            accessibilityRole="button"
            style={({ pressed }) => [styles.spinWrap, (pressed || spinning) && styles.pressed]}>
            <LinearGradient
              colors={[theme.buttonFrom, theme.buttonTo]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.spinButton}>
              <Text style={styles.spinText}>{result ? 'Spin again' : 'Spin'}</Text>
            </LinearGradient>
          </Pressable>

          <Pressable
            onPress={shuffle}
            disabled={spinning}
            accessibilityRole="button"
            style={({ pressed }) => [styles.shuffle, pressed && styles.pressed]}>
            <Text style={styles.shuffleText}>New dishes</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  header: { alignItems: 'center', gap: 6, marginTop: 8 },
  title: {
    color: theme.text,
    fontFamily: theme.fontBold,
    fontSize: 32,
    textAlign: 'center',
  },
  subtitle: {
    color: theme.textMuted,
    fontFamily: theme.fontRegular,
    fontSize: 16,
    textAlign: 'center',
  },
  resultArea: { height: 88, justifyContent: 'center', alignSelf: 'stretch' },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    alignSelf: 'center',
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 24,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  resultEmoji: { fontSize: 44 },
  resultLabel: { color: theme.textMuted, fontFamily: theme.fontMedium, fontSize: 14 },
  resultName: { color: theme.text, fontFamily: theme.fontBold, fontSize: 28 },
  hint: {
    color: theme.textMuted,
    fontFamily: theme.fontMedium,
    fontSize: 16,
    textAlign: 'center',
  },
  actions: { alignSelf: 'stretch', alignItems: 'center', gap: 10, marginBottom: 8 },
  spinWrap: {
    alignSelf: 'stretch',
    maxWidth: 360,
    width: '100%',
    borderRadius: 30,
    boxShadow: '0 8px 24px rgba(255,107,107,0.45)',
  },
  spinButton: {
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinText: { color: '#FFFFFF', fontFamily: theme.fontBold, fontSize: 22, letterSpacing: 0.5 },
  shuffle: { paddingVertical: 10, paddingHorizontal: 18 },
  shuffleText: {
    color: theme.textMuted,
    fontFamily: theme.fontMedium,
    fontSize: 16,
    textDecorationLine: 'underline',
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
