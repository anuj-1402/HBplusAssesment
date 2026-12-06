import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({
  message = 'Verifying session...',
}: LoadingScreenProps) {
  return (
    <View className="flex-1 items-center justify-center bg-slate-50 px-6">
      <View className="items-center rounded-2xl border border-slate-200 bg-white px-8 py-7 shadow-sm">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-sm font-medium text-slate-600">{message}</Text>
      </View>
    </View>
  );
}
