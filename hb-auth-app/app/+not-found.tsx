import React from 'react';
import { Image, Text, View } from 'react-native';
import { Link, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

const hbLogo = require('../assets/images/hbplus-logo.png');

export default function NotFoundScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <Stack.Screen options={{ title: 'Page Not Found' }} />
      <View className="flex-1 items-center justify-center px-6">
        <View className="w-full max-w-md items-start rounded-2xl bg-[#F5F2E9] p-8">
          <Image
            source={hbLogo}
            style={{ width: 38, height: 30 }}
            resizeMode="contain"
            accessibilityLabel="HB+ Logo"
          />
          <Text className="mt-5 text-xl font-bold text-[#1A1A1A]">
            Page not found
          </Text>
          <Text className="mt-2 text-sm leading-6 text-[#636363]">
            The route you requested does not exist.
          </Text>
          <Link
            href="/"
            className="mt-6 rounded-lg bg-[#9F4022] px-5 py-3 text-sm font-semibold text-white"
          >
            Go to Home
          </Link>
        </View>
      </View>
    </SafeAreaView>
  );
}
