import React from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';

const hbLogo = require('../../assets/images/hbplus-logo.png');

interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({
  message = 'Verifying session...',
}: LoadingScreenProps) {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <View className="items-center px-6 py-6">
        <Image
          source={hbLogo}
          style={{ width: 42, height: 34 }}
          resizeMode="contain"
          accessibilityLabel="HB+ Logo"
        />
        <ActivityIndicator
          size="small"
          color="#9F4022"
          style={{ marginTop: 20 }}
        />
        <Text className="mt-3 text-sm font-medium text-[#636363]">{message}</Text>
      </View>
    </View>
  );
}
