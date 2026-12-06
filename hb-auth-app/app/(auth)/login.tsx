import React from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GoogleSignInButton } from '@/src/components/GoogleSignInButton';
import { LoadingScreen } from '@/src/components/LoadingScreen';
import { ALLOWED_DOMAIN } from '@/src/constants/auth';
import { useAuth } from '@/src/context/AuthContext';

const hbLogo = require('../../assets/images/hbplus-logo.png');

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
    <SafeAreaView className="flex-1 bg-white">
      {/* Clean top bar matching hbplus.fit header */}
      <View className="border-b border-black/10 bg-white px-5 py-4 sm:px-8">
        <View className="mx-auto w-full max-w-4xl flex-row items-center justify-between">
          <Image
            source={hbLogo}
            style={{ width: 34, height: 28 }}
            resizeMode="contain"
            accessibilityLabel="HB+ Logo"
          />
          <Text className="text-xs font-medium text-[#636363]">
            @{ALLOWED_DOMAIN} Portal
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerClassName="flex-grow items-center justify-center px-5 py-12"
        keyboardShouldPersistTaps="handled"
      >
        <View className="w-full max-w-md rounded-2xl bg-[#F5F2E9] p-8 sm:p-10">
          <View className="items-center">
            <Image
              source={hbLogo}
              style={{ width: 76, height: 60 }}
              resizeMode="contain"
              accessibilityLabel="HB+ Logo"
            />

            <Text className="mt-5 text-center text-2xl font-bold tracking-tight text-[#1A1A1A]">
              Sign in to HB+
            </Text>
            <Text className="mt-2 text-center text-sm leading-6 text-[#636363]">
              Use your official{' '}
              <Text className="font-semibold text-[#1A1A1A]">
                @{ALLOWED_DOMAIN}
              </Text>{' '}
              Google account to access your team workspace.
            </Text>
          </View>

          {error ? (
            <View
              accessibilityRole="alert"
              className="mt-6 flex-row items-start gap-3 rounded-lg bg-[#FDF2F2] p-3.5"
            >
              <Ionicons
                name="alert-circle"
                size={18}
                color="#B42318"
                style={{ marginTop: 2 }}
              />
              <Text className="flex-1 text-sm font-medium leading-5 text-[#912018]">
                {error}
              </Text>
              <Pressable
                onPress={clearError}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Dismiss error"
                className="rounded p-0.5 active:bg-[#FADBD8]"
              >
                <Ionicons name="close" size={17} color="#912018" />
              </Pressable>
            </View>
          ) : null}

          <View className="mt-7">
            <GoogleSignInButton
              onPress={signInWithGoogle}
              isLoading={isAuthInProgress}
            />
          </View>

          <View className="mt-6 border-t border-black/10 pt-5">
            <Text className="text-center text-xs leading-5 text-[#6E6E73]">
              Protected with Google OAuth 2.0 and domain-level access control.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
