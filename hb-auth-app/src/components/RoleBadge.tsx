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
      className={`flex-row items-center gap-1.5 rounded-md px-2.5 py-1 ${
        isAdmin ? 'bg-[#FAF0EC]' : 'bg-[#F5F2E9]'
      }`}
    >
      <Ionicons
        name={isAdmin ? 'shield-checkmark' : 'person'}
        size={12}
        color={isAdmin ? '#9F4022' : '#4B4B4B'}
      />
      <Text
        className={`text-xs font-semibold tracking-wide ${
          isAdmin ? 'text-[#9F4022]' : 'text-[#4B4B4B]'
        }`}
      >
        {isAdmin ? 'Admin' : 'Member'}
      </Text>
    </View>
  );
}
