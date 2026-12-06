import React from 'react';
import { Text, View } from 'react-native';
import { Link, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NotFoundScreen() {
  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <Stack.Screen options={{ title: 'Page Not Found' }} />
      <View className="flex-1 items-center justify-center px-6">
        <View className="w-full max-w-md items-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <Text className="text-xl font-bold text-slate-900">
            Page not found
          </Text>
          <Text className="mt-2 text-center text-sm text-slate-500">
            The route you requested does not exist.
          </Text>
          <Link
            href="/"
            className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
          >
            Go to Home
          </Link>
        </View>
      </View>
    </SafeAreaView>
  );
}
