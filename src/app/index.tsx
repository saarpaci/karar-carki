import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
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
import { type Food, type Meal, MEALS, mealForTime, pickRandomFoods } from '@/data/foods';
import { DELIVERY_APPS, mapsSearchUrl } from '@/data/places';
import { useSounds } from '@/hooks/use-sounds';
import { theme } from '@/theme';

const SLICES = 8;
const SPIN_MS = 4500;
const RESULT_LABEL: Record<Meal, string> = {
  breakfast: 'This morning it’s',
  lunch: 'For lunch it’s',
  dinner: 'Tonight it’s',
};

export default function HomeScreen() {
  const { width, height } = useWindowDimensions();
  const wheelSize = Math.min(width - 40, height * 0.41, 420);

  // The meal follows the clock, and a fresh set of dishes comes every time the app opens.
  const [meal, setMeal] = useState<Meal>(() => mealForTime());
  const [foods, setFoods] = useState<Food[]>(() => pickRandomFoods(meal, SLICES));
  const pickedByHand = useRef(false);
  const [result, setResult] = useState<Food | null>(null);
  const [spinning, setSpinning] = useState(false);
  const rotation = useSharedValue(0);
  const step = 360 / foods.length;
  const { soundOn, toggleSound, playTick, playWin, unlock } = useSounds();

  // A click and a light buzz each time a slice passes the pointer.
  const onTick = useCallback(() => {
    playTick();
    if (Platform.OS !== 'web') Haptics.selectionAsync();
  }, [playTick]);

  useAnimatedReaction(
    () => Math.floor((rotation.value + step / 2) / step),
    (current, previous) => {
      if (previous !== null && current !== previous) scheduleOnRN(onTick);
    },
    [onTick, step],
  );

  const finish = useCallback(
    (food: Food) => {
      setResult(food);
      setSpinning(false);
      playWin();
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
    [playWin],
  );

  const spin = () => {
    if (spinning) return;
    unlock();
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

  const open = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  const shuffle = () => {
    if (spinning) return;
    setResult(null);
    setFoods(pickRandomFoods(meal, SLICES));
  };

  const chooseMeal = (next: Meal, byHand = true) => {
    if (spinning) return;
    pickedByHand.current = byHand;
    setMeal(next);
    setResult(null);
    setFoods(pickRandomFoods(next, SLICES));
  };

  // Coming back to the app later: follow the clock again, unless a meal was picked by hand.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || pickedByHand.current) return;
      const now = mealForTime();
      if (now !== meal) {
        setMeal(now);
        setResult(null);
        setFoods(pickRandomFoods(now, SLICES));
      }
    });
    return () => sub.remove();
  }, [meal]);

  return (
    <LinearGradient
      colors={[theme.backgroundTop, theme.backgroundBottom]}
      style={styles.fill}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.title}>What&apos;s for {meal}?</Text>
          <Text style={styles.subtitle}>Spin the wheel and let fate decide.</Text>
          <View style={styles.meals} accessibilityRole="tablist">
            {MEALS.map((m) => {
              const active = m.id === meal;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => chooseMeal(m.id)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  style={[styles.mealTab, active && styles.mealTabActive]}>
                  <Text style={[styles.mealText, active && styles.mealTextActive]}>{m.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Wheel foods={foods} size={wheelSize} rotation={rotation} />

        <View style={styles.resultArea}>
          {result ? (
            <Animated.View entering={FadeInDown.springify()} style={styles.resultBlock}>
              <View style={styles.resultCard}>
                <Text style={styles.resultEmoji}>{result.emoji}</Text>
                <View style={styles.resultText}>
                  <Text style={styles.resultLabel}>{RESULT_LABEL[meal]}</Text>
                  <Text style={styles.resultName}>{result.name}</Text>
                </View>
                <Pressable
                  onPress={() => open(mapsSearchUrl(result.name))}
                  accessibilityRole="link"
                  style={({ pressed }) => [styles.nearby, pressed && styles.pressed]}>
                  <Text style={styles.nearbyText}>Find nearby</Text>
                </Pressable>
              </View>
              <Text style={styles.orderOn}>or order on</Text>
              <View style={styles.deliveryRow}>
                {DELIVERY_APPS.map((app) => (
                  <Pressable
                    key={app.name}
                    onPress={() => open(app.url(result.name))}
                    accessibilityRole="link"
                    style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
                    <View style={[styles.dot, { backgroundColor: app.color }]} />
                    <Text style={styles.chipText}>{app.name}</Text>
                  </Pressable>
                ))}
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

          <View style={styles.secondaryRow}>
            <Pressable
              onPress={shuffle}
              disabled={spinning}
              accessibilityRole="button"
              style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
              <Text style={styles.shuffleText}>New dishes</Text>
            </Pressable>
            <Pressable
              onPress={toggleSound}
              accessibilityRole="switch"
              accessibilityLabel="Sound"
              accessibilityState={{ checked: soundOn }}
              style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
              <Text style={styles.soundText}>{soundOn ? '🔊  Sound on' : '🔇  Sound off'}</Text>
            </Pressable>
          </View>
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
  meals: {
    flexDirection: 'row',
    marginTop: 10,
    padding: 4,
    gap: 4,
    borderRadius: 22,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  mealTab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 18 },
  mealTabActive: { backgroundColor: '#FFFFFF' },
  mealText: { color: theme.textMuted, fontFamily: theme.fontMedium, fontSize: 15 },
  mealTextActive: { color: theme.sliceText, fontFamily: theme.fontBold },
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
  resultArea: { height: 150, justifyContent: 'center', alignSelf: 'stretch' },
  resultBlock: { alignSelf: 'stretch', alignItems: 'center', gap: 8 },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 400,
    paddingVertical: 12,
    paddingLeft: 18,
    paddingRight: 12,
    borderRadius: 24,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  resultEmoji: { fontSize: 40 },
  resultText: { flex: 1 },
  nearby: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  nearbyText: { color: theme.sliceText, fontFamily: theme.fontBold, fontSize: 15 },
  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  orderOn: { color: theme.textMuted, fontFamily: theme.fontMedium, fontSize: 13 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.cardBorder,
    backgroundColor: theme.card,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  chipText: { color: theme.text, fontFamily: theme.fontMedium, fontSize: 13 },
  resultLabel: { color: theme.textMuted, fontFamily: theme.fontMedium, fontSize: 14 },
  resultName: { color: theme.text, fontFamily: theme.fontBold, fontSize: 26 },
  hint: {
    color: theme.textMuted,
    fontFamily: theme.fontMedium,
    fontSize: 16,
    textAlign: 'center',
  },
  actions: { alignSelf: 'stretch', alignItems: 'center', gap: 10, marginBottom: 8 },
  spinWrap: {
    alignSelf: 'center',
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
  secondaryRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  secondary: { paddingVertical: 10, paddingHorizontal: 14 },
  soundText: { color: theme.textMuted, fontFamily: theme.fontMedium, fontSize: 16 },
  shuffleText: {
    color: theme.textMuted,
    fontFamily: theme.fontMedium,
    fontSize: 16,
    textDecorationLine: 'underline',
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
