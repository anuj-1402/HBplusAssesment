import React from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

const googleLogo = require('../../assets/images/google-logo.png');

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
      className={`w-full flex-row items-center justify-center rounded-lg bg-[#9F4022] px-5 py-3.5 ${
        isDisabled ? 'opacity-60' : 'hover:bg-[#88351B] active:bg-[#7A2E17]'
      }`}
    >
      {isLoading ? (
        <View className="flex-row items-center gap-2.5">
          <ActivityIndicator size="small" color="#FFFFFF" />
          <Text className="text-[15px] font-semibold tracking-tight text-white">
            Signing in...
          </Text>
        </View>
      ) : (
        <View className="flex-row items-center gap-3">
          <View className="h-6 w-6 items-center justify-center rounded bg-white">
            <Image
              source={googleLogo}
              style={{ width: 15, height: 15 }}
              resizeMode="contain"
            />
          </View>
          <Text className="text-[15px] font-semibold tracking-tight text-white">
            Login with Google
          </Text>
        </View>
      )}
    </Pressable>
  );
}
