import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Food, Meal } from '@/data/foods';
import { directionsUrl, findNearby, formatDistance, type Place } from '@/data/nearby';
import { mapsSearchUrl } from '@/data/places';
import { theme } from '@/theme';

type Props = {
  food: Food;
  meal: Meal;
  onClose: () => void;
};

type State =
  | { step: 'locating' }
  | { step: 'searching' }
  | { step: 'done'; places: Place[] }
  | { step: 'denied' }
  | { step: 'error' };

/** A sheet that slides up with the closest places serving the dish. Mount it with a new `key` per search. */
export function NearbySheet({ food, meal, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<State>({ step: 'locating' });

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (!permission.granted) {
          if (!cancelled) setState({ step: 'denied' });
          return;
        }
        // A recent fix is instant; otherwise ask for a fresh one (city-block accuracy is enough).
        const position =
          (await Location.getLastKnownPositionAsync({ maxAge: 5 * 60 * 1000 })) ??
          (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
        if (cancelled) return;
        setState({ step: 'searching' });
        const places = await findNearby(food, meal, position.coords);
        if (!cancelled) setState({ step: 'done', places });
      } catch {
        if (!cancelled) setState({ step: 'error' });
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [food, meal]);

  const open = (url: string) => Linking.openURL(url).catch(() => {});
  const name = food.name;

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.handle} />
        <Text style={styles.title}>
          {food.emoji} {name} near you
        </Text>

        {state.step === 'locating' || state.step === 'searching' ? (
          <View style={styles.center}>
            <ActivityIndicator color="#FFFFFF" />
            <Text style={styles.muted}>
              {state.step === 'locating' ? 'Finding where you are…' : `Looking for ${name.toLowerCase()} places…`}
            </Text>
          </View>
        ) : null}

        {state.step === 'done' && state.places.length > 0 ? (
          <View style={styles.list}>
            {state.places.map((place, i) => (
              <Pressable
                key={place.id}
                onPress={() => open(directionsUrl(place))}
                accessibilityRole="link"
                accessibilityHint="Opens directions in Google Maps"
                style={({ pressed }) => [styles.place, pressed && styles.pressed]}>
                <View style={[styles.rank, { backgroundColor: theme.slices[i] }]}>
                  <Text style={styles.rankText}>{i + 1}</Text>
                </View>
                <View style={styles.placeText}>
                  <Text style={styles.placeName} numberOfLines={1}>
                    {place.name}
                  </Text>
                  <Text style={styles.placeMeta} numberOfLines={1}>
                    {[place.kind, place.street].filter(Boolean).join(' · ')}
                  </Text>
                  <Text style={styles.placeMeta} numberOfLines={1}>
                    {formatDistance(place.distance)}
                    {place.hours ? `  ·  ${place.hours}` : ''}
                  </Text>
                </View>
                <Text style={styles.go}>Go ›</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {state.step === 'done' && state.places.length === 0 ? (
          <Text style={[styles.muted, styles.message]}>
            No {name.toLowerCase()} places found within 2.5 miles on OpenStreetMap.
          </Text>
        ) : null}
        {state.step === 'denied' ? (
          <Text style={[styles.muted, styles.message]}>
            Location is off for Spin to Eat, so we can’t see what’s near you. You can still search in
            Google Maps.
          </Text>
        ) : null}
        {state.step === 'error' ? (
          <Text style={[styles.muted, styles.message]}>
            Couldn’t reach the map service just now. Check your connection, or search in Google Maps.
          </Text>
        ) : null}

        <Pressable
          onPress={() => open(mapsSearchUrl(name))}
          accessibilityRole="link"
          style={({ pressed }) => [styles.mapsButton, pressed && styles.pressed]}>
          <Text style={styles.mapsText}>Search in Google Maps</Text>
        </Pressable>
        <Pressable onPress={() => open('https://www.openstreetmap.org/copyright')} accessibilityRole="link">
          <Text style={styles.credit}>Places data © OpenStreetMap contributors</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    backgroundColor: '#1E1040',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 14,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  title: { color: theme.text, fontFamily: theme.fontBold, fontSize: 24 },
  center: { alignItems: 'center', gap: 10, paddingVertical: 28 },
  muted: { color: theme.textMuted, fontFamily: theme.fontMedium, fontSize: 15 },
  message: { paddingVertical: 8, lineHeight: 21 },
  list: { gap: 10 },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 18,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  rank: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  rankText: { color: theme.sliceText, fontFamily: theme.fontBold, fontSize: 16 },
  placeText: { flex: 1, gap: 2 },
  placeName: { color: theme.text, fontFamily: theme.fontBold, fontSize: 17 },
  placeMeta: { color: theme.textMuted, fontFamily: theme.fontRegular, fontSize: 13 },
  go: { color: theme.buttonTo, fontFamily: theme.fontBold, fontSize: 15 },
  mapsButton: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },
  mapsText: { color: theme.sliceText, fontFamily: theme.fontBold, fontSize: 16 },
  credit: { color: theme.textMuted, fontFamily: theme.fontRegular, fontSize: 12, textAlign: 'center' },
  pressed: { opacity: 0.85 },
});
