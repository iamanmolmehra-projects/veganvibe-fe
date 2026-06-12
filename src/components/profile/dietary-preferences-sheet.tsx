import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    useColorScheme,
    View,
} from 'react-native';

import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

interface DietaryPreferencesSheetProps {
  onSave: (selected: string[]) => void;
}

const DIETARY_OPTIONS = [
  { id: 'vegan', label: 'Vegan', icon: 'eco' as const },
  { id: 'gluten-free', label: 'Gluten-Free', icon: 'no-meals' as const },
  { id: 'nut-free', label: 'Nut-Free', icon: 'block' as const },
  { id: 'soy-free', label: 'Soy-Free', icon: 'block' as const },
  { id: 'organic', label: 'Organic Only', icon: 'grass' as const },
  { id: 'raw', label: 'Raw Food', icon: 'spa' as const },
  { id: 'low-sugar', label: 'Low Sugar', icon: 'local-cafe' as const },
  { id: 'whole-food', label: 'Whole Food', icon: 'restaurant' as const },
];

export function DietaryPreferencesSheet({ onSave }: DietaryPreferencesSheetProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  const [selected, setSelected] = useState<string[]>(['vegan']);

  const toggleOption = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSave = useCallback(() => {
    onSave(selected);
  }, [selected, onSave]);

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.onSurface }]}>Dietary Preferences</Text>
      <Text style={[styles.subtitle, { color: colors.onSurfaceVariant }]}>
        Select your dietary requirements to personalize recommendations
      </Text>

      <ScrollView
        style={styles.optionsList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.optionsContent}
      >
        {DIETARY_OPTIONS.map((option) => {
          const isSelected = selected.includes(option.id);
          return (
            <Pressable
              key={option.id}
              onPress={() => toggleOption(option.id)}
              style={[
                styles.optionChip,
                {
                  backgroundColor: isSelected
                    ? colors.primaryContainer
                    : colors.surfaceContainerLow,
                  borderColor: isSelected ? colors.primary : colors.outlineVariant,
                },
              ]}
            >
              <MaterialIcons
                name={option.icon}
                size={20}
                color={isSelected ? colors.primary : colors.outline}
              />
              <Text
                style={[
                  styles.optionLabel,
                  { color: isSelected ? colors.primary : colors.onSurface },
                ]}
              >
                {option.label}
              </Text>
              {isSelected && (
                <MaterialIcons name="check-circle" size={18} color={colors.primary} />
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable
        style={({ pressed }) => [
          styles.saveButton,
          { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
        ]}
        onPress={handleSave}
      >
        <Text style={[styles.saveButtonText, { color: colors.onPrimary }]}>
          Save Preferences
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing['2xl'],
    paddingBottom: Spacing['3xl'],
  },
  title: {
    ...Typography.headlineSm,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.bodySm,
    textAlign: 'center',
    marginBottom: Spacing['2xl'],
  },
  optionsList: {
    maxHeight: 280,
  },
  optionsContent: {
    gap: Spacing.sm,
  },
  optionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  optionLabel: {
    ...Typography.labelMd,
    flex: 1,
  },
  saveButton: {
    marginTop: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
  },
  saveButtonText: {
    ...Typography.labelLg,
  },
});
