import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GoogleSignInButton } from '@/src/components/GoogleSignInButton';
import { LoadingScreen } from '@/src/components/LoadingScreen';
import { ALLOWED_DOMAIN } from '@/src/constants/auth';
import { useAuth } from '@/src/context/AuthContext';

export default function LoginScreen() {
  const {
    session,
    isLoading,
    isAuthInProgress,
    error,
    signInWithGoogle,
    clearError,
  } = useAuth();

  if (isLoading) {
    return <LoadingScreen message="Checking authentication..." />;
  }

  if (session) {
    return <Redirect href="/dashboard" />;
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView
        contentContainerClassName="flex-grow items-center justify-center px-5 py-10"
        keyboardShouldPersistTaps="handled"
      >
        <View className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <View className="items-center">
            <View className="mb-5 h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 shadow-sm">
              <Ionicons name="shield-checkmark-outline" size={28} color="#ffffff" />
            </View>

            <Text className="text-center text-2xl font-bold tracking-tight text-slate-900">
              HB+ Access Portal
            </Text>
            <Text className="mt-2 text-center text-sm leading-5 text-slate-500">
              Sign in with your organization Google account to access your
              protected workspace.
            </Text>
          </View>

          <View className="mt-6 flex-row items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5">
            <Ionicons name="business-outline" size={16} color="#1d4ed8" />
            <Text className="text-xs font-semibold text-blue-700">
              Authorized domain: @{ALLOWED_DOMAIN}
            </Text>
          </View>

          {error ? (
            <View
              accessibilityRole="alert"
              className="mt-5 flex-row items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
            >
              <Ionicons
                name="alert-circle"
                size={20}
                color="#dc2626"
                style={{ marginTop: 1 }}
              />
              <Text className="flex-1 text-sm font-medium leading-5 text-red-700">
                {error}
              </Text>
              <Pressable
                onPress={clearError}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Dismiss error"
                className="rounded-md p-0.5 active:bg-red-100"
              >
                <Ionicons name="close" size={18} color="#b91c1c" />
              </Pressable>
            </View>
          ) : null}

          <View className="mt-6">
            <GoogleSignInButton
              onPress={signInWithGoogle}
              isLoading={isAuthInProgress}
            />
          </View>

          <View className="mt-7 border-t border-slate-100 pt-5">
            <View className="flex-row items-center justify-center gap-1.5">
              <Ionicons name="lock-closed-outline" size={13} color="#64748b" />
              <Text className="text-center text-xs text-slate-500">
                Protected by Google OAuth 2.0 & server-side domain enforcement
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
