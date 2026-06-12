import { MaterialIcons } from '@expo/vector-icons';
import { useCallback, useState } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    useColorScheme,
    View,
} from 'react-native';

import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';
import { useAuth } from '@/hooks';

interface EditProfileSheetProps {
  onSave: (data: { name: string; bio: string }) => void;
}

export function EditProfileSheet({ onSave }: EditProfileSheetProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { user } = useAuth();

  const [name, setName] = useState(user?.name ?? 'User');
  const [bio, setBio] = useState('Passionate about plant-based living');

  const getInitials = (n: string) => {
    const parts = n.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  const handleSave = useCallback(() => {
    onSave({ name, bio });
  }, [name, bio, onSave]);

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.onSurface }]}>Edit Profile</Text>

      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={[styles.avatarWrapper, { backgroundColor: colors.primaryContainer }]}>
          <Text style={[styles.avatarInitials, { color: colors.onPrimaryContainer }]}>
            {getInitials(name)}
          </Text>
          <View style={[styles.editBadge, { backgroundColor: colors.primary }]}>
            <MaterialIcons name="edit" size={14} color={colors.onPrimary} />
          </View>
        </View>
      </View>

      {/* Name Input */}
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>Name</Text>
        <TextInput
          style={[
            styles.input,
            {
              color: colors.onSurface,
              backgroundColor: colors.surfaceContainerLow,
              borderColor: colors.outlineVariant,
            },
          ]}
          value={name}
          onChangeText={setName}
          placeholder="Your name"
          placeholderTextColor={colors.outline}
        />
      </View>

      {/* Bio Input */}
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: colors.onSurfaceVariant }]}>Bio</Text>
        <TextInput
          style={[
            styles.input,
            styles.bioInput,
            {
              color: colors.onSurface,
              backgroundColor: colors.surfaceContainerLow,
              borderColor: colors.outlineVariant,
            },
          ]}
          value={bio}
          onChangeText={setBio}
          placeholder="Tell us about yourself"
          placeholderTextColor={colors.outline}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
      </View>

      {/* Save Button */}
      <Pressable
        style={({ pressed }) => [
          styles.saveButton,
          { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
        ]}
        onPress={handleSave}
      >
        <Text style={[styles.saveButtonText, { color: colors.onPrimary }]}>
          Save Changes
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
    marginBottom: Spacing['2xl'],
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
  },
  avatarWrapper: {
    position: 'relative',
    width: 80,
    height: 80,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 1,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    ...Typography.labelMd,
    marginBottom: Spacing.xs,
  },
  input: {
    ...Typography.bodyMd,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  bioInput: {
    minHeight: 80,
    paddingTop: Spacing.md,
  },
  saveButton: {
    marginTop: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
  },
  saveButtonText: {
    ...Typography.labelLg,
  },
});
