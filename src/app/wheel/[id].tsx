import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  MAX_NAME_LENGTH,
  MAX_OPTION_LENGTH,
  MAX_OPTIONS,
  MIN_OPTIONS,
  useWheels,
} from '@/state/wheels';
import { theme } from '@/theme';

/** Make a new wheel (/wheel/new) or edit one (/wheel/<id>). */
export default function EditWheelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { wheels, save, remove, select } = useWheels();
  const existing = wheels.find((w) => w.id === id);
  const isNew = !existing;

  const [name, setName] = useState(existing?.name ?? '');
  const [options, setOptions] = useState<string[]>(existing?.options ?? []);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const addOption = () => {
    const value = draft.trim();
    if (!value) return setError('Type an option first');
    if (options.length >= MAX_OPTIONS) return setError(`A wheel holds up to ${MAX_OPTIONS} options`);
    setOptions([...options, value]);
    setDraft('');
    setError('');
    input.current?.focus();
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
    setError('');
  };

  const onSave = () => {
    if (!name.trim()) return setError('Give your wheel a name');
    const all = draft.trim() ? [...options, draft.trim()] : options;
    if (all.length < MIN_OPTIONS) return setError(`Add at least ${MIN_OPTIONS} options`);
    const savedId = save({ id: existing?.id, name, options: all });
    select(savedId);
    close();
  };

  const onDelete = () => {
    if (!existing) return;
    if (!confirmDelete) return setConfirmDelete(true);
    remove(existing.id);
    close();
  };

  return (
    <LinearGradient colors={[theme.backgroundTop, theme.backgroundBottom]} style={styles.fill}>
      <SafeAreaView style={styles.fill}>
        <KeyboardAvoidingView
          style={styles.fill}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.topBar}>
            <Pressable onPress={close} hitSlop={10} accessibilityRole="button">
              <Text style={styles.topAction}>Cancel</Text>
            </Pressable>
            <Text style={styles.topTitle}>{isNew ? 'New wheel' : 'Edit wheel'}</Text>
            <Pressable onPress={onSave} hitSlop={10} accessibilityRole="button">
              <Text style={[styles.topAction, styles.topSave]}>Save</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>Name</Text>
            <TextInput
              value={name}
              onChangeText={(t) => {
                setName(t);
                setError('');
              }}
              placeholder="Who does the dishes?"
              placeholderTextColor={theme.textMuted}
              maxLength={MAX_NAME_LENGTH}
              style={styles.input}
              returnKeyType="next"
              onSubmitEditing={() => input.current?.focus()}
            />

            <Text style={styles.label}>
              Options · {options.length}/{MAX_OPTIONS}
            </Text>
            {options.map((option, i) => (
              <View key={`${i}-${option}`} style={styles.optionRow}>
                <View style={[styles.swatch, { backgroundColor: theme.slices[i % theme.slices.length] }]} />
                <Text style={styles.optionText} numberOfLines={1}>
                  {option}
                </Text>
                <Pressable
                  onPress={() => removeOption(i)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${option}`}
                  style={styles.remove}>
                  <Text style={styles.removeText}>✕</Text>
                </Pressable>
              </View>
            ))}

            {options.length < MAX_OPTIONS ? (
              <View style={styles.addRow}>
                <TextInput
                  ref={input}
                  value={draft}
                  onChangeText={(t) => {
                    setDraft(t);
                    setError('');
                  }}
                  placeholder={options.length === 0 ? 'Me' : 'Add another option'}
                  placeholderTextColor={theme.textMuted}
                  maxLength={MAX_OPTION_LENGTH}
                  style={[styles.input, styles.addInput]}
                  returnKeyType="done"
                  submitBehavior="submit"
                  onSubmitEditing={addOption}
                />
                <Pressable onPress={addOption} accessibilityRole="button" style={styles.addButton}>
                  <Text style={styles.addButtonText}>Add</Text>
                </Pressable>
              </View>
            ) : null}

            {error ? <Text style={styles.error}>{error}</Text> : null}

            {existing ? (
              <Pressable onPress={onDelete} accessibilityRole="button" style={styles.delete}>
                <Text style={styles.deleteText}>
                  {confirmDelete ? 'Tap again to delete this wheel' : 'Delete wheel'}
                </Text>
              </Pressable>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  topTitle: { color: theme.text, fontFamily: theme.fontBold, fontSize: 20 },
  topAction: { color: theme.textMuted, fontFamily: theme.fontMedium, fontSize: 17 },
  topSave: { color: theme.buttonTo, fontFamily: theme.fontBold },
  body: { paddingHorizontal: 20, paddingBottom: 40, gap: 10 },
  label: {
    color: theme.textMuted,
    fontFamily: theme.fontMedium,
    fontSize: 14,
    marginTop: 14,
  },
  input: {
    color: theme.text,
    fontFamily: theme.fontMedium,
    fontSize: 17,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: theme.card,
  },
  swatch: { width: 14, height: 14, borderRadius: 7 },
  optionText: { flex: 1, color: theme.text, fontFamily: theme.fontMedium, fontSize: 17 },
  remove: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  removeText: { color: theme.textMuted, fontSize: 16 },
  addRow: { flexDirection: 'row', gap: 8 },
  addInput: { flex: 1 },
  addButton: {
    paddingHorizontal: 20,
    borderRadius: 16,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  addButtonText: { color: theme.sliceText, fontFamily: theme.fontBold, fontSize: 16 },
  error: { color: '#FF8A8A', fontFamily: theme.fontMedium, fontSize: 14 },
  delete: { marginTop: 28, alignSelf: 'center', padding: 10 },
  deleteText: { color: '#FF8A8A', fontFamily: theme.fontMedium, fontSize: 16 },
});
