import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import type { UserRole } from '../types/auth';

interface RoleBadgeProps {
  role: UserRole;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const isAdmin = role === 'admin';

  return (
    <View
      className={`flex-row items-center gap-1.5 rounded-full border px-3 py-1 ${
        isAdmin
          ? 'border-indigo-200 bg-indigo-50'
          : 'border-emerald-200 bg-emerald-50'
      }`}
    >
      <Ionicons
        name={isAdmin ? 'shield-checkmark' : 'person'}
        size={13}
        color={isAdmin ? '#4338ca' : '#047857'}
      />
      <Text
        className={`text-xs font-bold tracking-wider ${
          isAdmin ? 'text-indigo-700' : 'text-emerald-700'
        }`}
      >
        {isAdmin ? 'ADMIN' : 'USER'}
      </Text>
    </View>
  );
}
