import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface GoogleSignInButtonProps {
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
}

export function GoogleSignInButton({
  onPress,
  isLoading = false,
  disabled = false,
}: GoogleSignInButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel="Login with Google"
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      className={`w-full flex-row items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3.5 shadow-sm ${
        isDisabled ? 'opacity-60' : 'active:bg-slate-100'
      }`}
    >
      {isLoading ? (
        <View className="flex-row items-center gap-3">
          <ActivityIndicator size="small" color="#1e293b" />
          <Text className="text-base font-semibold text-slate-800">
            Signing in...
          </Text>
        </View>
      ) : (
        <View className="flex-row items-center gap-3">
          <Ionicons name="logo-google" size={20} color="#EA4335" />
          <Text className="text-base font-semibold text-slate-800">
            Login with Google
          </Text>
        </View>
      )}
    </Pressable>
  );
}
