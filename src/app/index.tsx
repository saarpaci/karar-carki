import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  Linking,
  Platform,
  Pressable,
  ScrollView,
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

import { NearbySheet } from '@/components/nearby-sheet';
import { Wheel, type WheelItem } from '@/components/wheel';
import { type Food, type Meal, MEALS, mealForTime, pickRandomFoods } from '@/data/foods';
import { DELIVERY_APPS } from '@/data/places';
import { useSounds } from '@/hooks/use-sounds';
import { useWheels } from '@/state/wheels';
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

  // Which wheel is showing: the built-in food wheel, or one the person made.
  const { wheels, selected, select } = useWheels();
  const custom = selected === 'food' ? null : (wheels.find((w) => w.id === selected) ?? null);

  // The meal follows the clock, and a fresh set of dishes comes every time the app opens.
  const [meal, setMeal] = useState<Meal>(() => mealForTime());
  const [foods, setFoods] = useState<Food[]>(() => pickRandomFoods(meal, SLICES));
  const pickedByHand = useRef(false);
  // A result belongs to the wheel it came from: switching or editing a wheel hides it.
  const [lastResult, setLastResult] = useState<{ key: string; item: WheelItem } | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [nearbyFor, setNearbyFor] = useState<Food | null>(null);
  const rotation = useSharedValue(0);
  const { soundOn, toggleSound, playTick, playWin, unlock } = useSounds();

  const items: WheelItem[] = custom ? custom.options.map((name) => ({ name })) : foods;
  const step = 360 / items.length;

  const wheelKey = `${custom ? custom.id : 'food'}::${items.map((i) => i.name).join('|')}`;
  const result = lastResult?.key === wheelKey ? lastResult.item : null;
  const setResult = (item: null) => setLastResult(item);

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
    (item: WheelItem, key: string) => {
      setLastResult({ key, item });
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
    const winner = Math.floor(Math.random() * items.length);
    const jitter = (Math.random() - 0.5) * step * 0.7;
    const current = rotation.value;
    const landing = (((-(winner + 0.5) * step - current) % 360) + 360) % 360;
    const target = current + 360 * 6 + landing + jitter;

    rotation.value = withTiming(
      target,
      { duration: SPIN_MS, easing: Easing.bezier(0.12, 0.8, 0.2, 1) },
      (done) => {
        if (done) scheduleOnRN(finish, items[winner], wheelKey);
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

  const chooseWheel = (choice: string) => {
    if (!spinning) select(choice);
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
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipScroll}
          contentContainerStyle={styles.chipRow}>
          {[{ id: 'food', name: '🍽️  Food' }, ...wheels].map((w) => {
            const active = (custom ? custom.id : 'food') === w.id;
            return (
              <Pressable
                key={w.id}
                onPress={() => chooseWheel(w.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[styles.wheelChip, active && styles.wheelChipActive]}>
                <Text
                  numberOfLines={1}
                  style={[styles.wheelChipText, active && styles.wheelChipTextActive]}>
                  {w.name}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => !spinning && router.push('/wheel/new')}
            accessibilityRole="button"
            style={[styles.wheelChip, styles.newChip]}>
            <Text style={styles.wheelChipText}>+ New wheel</Text>
          </Pressable>
        </ScrollView>

        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
            {custom ? custom.name : `What’s for ${meal}?`}
          </Text>
          <View style={styles.subRow}>
            {custom ? (
              <Text style={styles.subtitle}>
                {custom.options.length} options · spin and let fate decide
              </Text>
            ) : (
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
                      <Text style={[styles.mealText, active && styles.mealTextActive]}>
                        {m.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        </View>

        <Wheel items={items} size={wheelSize} rotation={rotation} />

        <View style={styles.resultArea}>
          {result && custom ? (
            <Animated.View entering={FadeInDown.springify()} style={styles.resultBlock}>
              <View style={[styles.resultCard, styles.resultCardCentered]}>
                <Text style={styles.resultEmoji}>🎉</Text>
                <View style={styles.resultText}>
                  <Text style={styles.resultLabel}>The wheel says</Text>
                  <Text style={styles.resultName} numberOfLines={2} adjustsFontSizeToFit>
                    {result.name}
                  </Text>
                </View>
              </View>
            </Animated.View>
          ) : result ? (
            <Animated.View entering={FadeInDown.springify()} style={styles.resultBlock}>
              <View style={styles.resultCard}>
                <Text style={styles.resultEmoji}>{result.emoji}</Text>
                <View style={styles.resultText}>
                  <Text style={styles.resultLabel}>{RESULT_LABEL[meal]}</Text>
                  <Text style={styles.resultName}>{result.name}</Text>
                </View>
                <Pressable
                  onPress={() => setNearbyFor(foods.find((f) => f.name === result.name) ?? null)}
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
            <Text style={styles.hint}>
              {spinning ? 'Spinning…' : custom ? 'Tap spin to decide' : 'Tap spin when you’re hungry'}
            </Text>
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
            {custom ? (
              <Pressable
                onPress={() => !spinning && router.push(`/wheel/${custom.id}`)}
                accessibilityRole="button"
                style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
                <Text style={styles.shuffleText}>Edit wheel</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={shuffle}
                disabled={spinning}
                accessibilityRole="button"
                style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
                <Text style={styles.shuffleText}>New dishes</Text>
              </Pressable>
            )}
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
      {nearbyFor ? (
        <NearbySheet
          key={nearbyFor.name}
          food={nearbyFor}
          meal={meal}
          onClose={() => setNearbyFor(null)}
        />
      ) : null}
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
  chipScroll: { flexGrow: 0, alignSelf: 'stretch', marginHorizontal: -20 },
  chipRow: { gap: 8, paddingHorizontal: 20, paddingVertical: 4 },
  wheelChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.cardBorder,
    maxWidth: 200,
  },
  wheelChipActive: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  newChip: { borderStyle: 'dashed', backgroundColor: 'transparent' },
  wheelChipText: { color: theme.text, fontFamily: theme.fontMedium, fontSize: 14 },
  wheelChipTextActive: { color: theme.sliceText, fontFamily: theme.fontBold },
  header: { alignItems: 'center', gap: 8, alignSelf: 'stretch' },
  subRow: { height: 46, justifyContent: 'center' },
  meals: {
    flexDirection: 'row',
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
  resultCardCentered: { maxWidth: 360 },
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
