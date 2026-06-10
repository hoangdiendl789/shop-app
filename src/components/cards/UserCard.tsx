/**
 * UserCard — thẻ người dùng cho màn hình quản trị.
 * Cho phép đổi vai trò và xóa.
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import type { SafeUser } from '@/types';
import { colors, radius, shadow, spacing, typography } from '@/theme';

interface UserCardProps {
  user: SafeUser;
  onToggleRole?: () => void;
  onDelete?: () => void;
}

export const UserCard: React.FC<UserCardProps> = ({
  user,
  onToggleRole,
  onDelete,
}) => {
  const isAdmin = user.role === 'admin';
  return (
    <View style={styles.card}>
      <View style={[styles.avatar, isAdmin && styles.avatarAdmin]}>
        <Text style={styles.avatarText}>
          {user.name.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <View style={[styles.roleTag, isAdmin ? styles.roleAdmin : styles.roleUser]}>
          <Text style={[styles.roleText, { color: isAdmin ? colors.primary : colors.secondary }]}>
            {isAdmin ? 'Quản trị' : 'Người dùng'}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        {onToggleRole ? (
          <TouchableOpacity onPress={onToggleRole} style={styles.iconBtn} accessibilityLabel="Đổi vai trò">
            <MaterialCommunityIcons
              name="account-switch"
              size={20}
              color={colors.info}
            />
          </TouchableOpacity>
        ) : null}
        {onDelete ? (
          <TouchableOpacity onPress={onDelete} style={styles.iconBtn} accessibilityLabel="Xóa người dùng">
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={20}
              color={colors.error}
            />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow.card,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarAdmin: { backgroundColor: colors.primary },
  avatarText: { ...typography.h3, color: colors.white },
  body: { flex: 1, marginLeft: spacing.md },
  name: { ...typography.bodyBold, color: colors.text },
  email: { ...typography.caption, color: colors.textSecondary },
  roleTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    marginTop: spacing.xs,
  },
  roleAdmin: { backgroundColor: `${colors.primary}18` },
  roleUser: { backgroundColor: `${colors.secondary}18` },
  roleText: { ...typography.small, fontWeight: '700' },
  actions: { flexDirection: 'row' },
  iconBtn: { padding: spacing.xs, marginLeft: spacing.xs },
});
