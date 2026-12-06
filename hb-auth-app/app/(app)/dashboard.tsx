import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RoleBadge } from '@/src/components/RoleBadge';
import { ALLOWED_DOMAIN } from '@/src/constants/auth';
import { useAuth } from '@/src/context/AuthContext';
import { supabase } from '@/src/lib/supabase';
import type { UserProfile, UserRole } from '@/src/types/auth';

const hbLogo = require('../../assets/images/hbplus-logo.png');

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || 'HB').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatDate(iso?: string | null): string {
  if (!iso) {
    return '—';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function DashboardScreen() {
  const { session, profile, signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const [teamProfiles, setTeamProfiles] = useState<UserProfile[]>([]);
  const [isTeamLoading, setIsTeamLoading] = useState(false);
  const [teamError, setTeamError] = useState<string | null>(null);

  const email = profile?.email ?? session?.user?.email ?? '';
  const metadata = session?.user?.user_metadata as
    | { full_name?: string; name?: string; avatar_url?: string; picture?: string }
    | undefined;
  const fullName =
    profile?.full_name ??
    metadata?.full_name ??
    metadata?.name ??
    email.split('@')[0] ??
    'Team Member';
  const avatarUrl = profile?.avatar_url ?? metadata?.avatar_url ?? metadata?.picture ?? null;
  const role: UserRole = profile?.role ?? 'user';
  const isAdmin = role === 'admin';

  const loadTeamDirectory = useCallback(async () => {
    if (!isAdmin) {
      return;
    }

    setIsTeamLoading(true);
    setTeamError(null);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        setTeamError(error.message);
        return;
      }

      setTeamProfiles((data as UserProfile[]) ?? []);
    } finally {
      setIsTeamLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadTeamDirectory();
  }, [loadTeamDirectory]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Top Bar matching hbplus.fit navigation */}
      <View className="border-b border-black/10 bg-white px-5 py-4 sm:px-8">
        <View className="mx-auto w-full max-w-4xl flex-row items-center justify-between">
          <View className="flex-row items-center gap-3">
            <Image
              source={hbLogo}
              style={{ width: 34, height: 28 }}
              resizeMode="contain"
              accessibilityLabel="HB+ Logo"
            />
            <View className="h-4 w-px bg-black/15" />
            <Text className="text-sm font-semibold text-[#1A1A1A]">
              Dashboard
            </Text>
          </View>

          <Pressable
            onPress={handleSignOut}
            disabled={isSigningOut}
            accessibilityRole="button"
            accessibilityLabel="Logout"
            className={`flex-row items-center gap-2 rounded-lg bg-[#F5F2E9] px-4 py-2 ${
              isSigningOut
                ? 'opacity-60'
                : 'hover:bg-[#EAE5D8] active:bg-[#E2DCCD]'
            }`}
          >
            {isSigningOut ? (
              <ActivityIndicator size="small" color="#1A1A1A" />
            ) : (
              <Ionicons name="log-out-outline" size={16} color="#1A1A1A" />
            )}
            <Text className="text-sm font-semibold text-[#1A1A1A]">
              {isSigningOut ? 'Logging out...' : 'Logout'}
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerClassName="items-center px-5 py-8 sm:px-8 sm:py-10">
        <View className="w-full max-w-4xl gap-8">
          {/* Editorial Profile Header — no outer box or border */}
          <View className="flex-col gap-5 border-b border-black/10 pb-8 sm:flex-row sm:items-center sm:justify-between">
            <View className="flex-row items-center gap-4">
              {avatarUrl && !avatarFailed ? (
                <Image
                  source={{ uri: avatarUrl }}
                  onError={() => setAvatarFailed(true)}
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: 32,
                    backgroundColor: '#F5F2E9',
                  }}
                />
              ) : (
                <View className="h-16 w-16 items-center justify-center rounded-full bg-[#F5F2E9]">
                  <Text className="text-lg font-bold text-[#1A1A1A]">
                    {getInitials(fullName, email)}
                  </Text>
                </View>
              )}

              <View className="flex-1">
                <Text className="text-2xl font-bold tracking-tight text-[#1A1A1A]">
                  {fullName}
                </Text>
                <Text className="mt-0.5 text-sm text-[#636363]">{email}</Text>

                <View className="mt-3 flex-row flex-wrap items-center gap-2">
                  <View className="flex-row items-center gap-1.5 rounded-md bg-[#ECFDF3] px-2.5 py-1">
                    <Ionicons
                      name="checkmark-circle"
                      size={13}
                      color="#15803D"
                    />
                    <Text className="text-xs font-semibold text-[#15803D]">
                      Verified @{ALLOWED_DOMAIN}
                    </Text>
                  </View>
                  <RoleBadge role={role} />
                </View>
              </View>
            </View>
          </View>

          {/* Borderless Warm Cream Stat Tiles matching hbplus.fit */}
          <View className="flex-col gap-4 sm:flex-row">
            <View className="rounded-2xl bg-[#F5F2E9] p-6 sm:flex-1">
              <Text className="text-xs font-medium text-[#636363]">
                Auth Provider
              </Text>
              <Text className="mt-2 text-lg font-bold tracking-tight text-[#1A1A1A]">
                Google OAuth 2.0
              </Text>
            </View>

            <View className="rounded-2xl bg-[#F5F2E9] p-6 sm:flex-1">
              <Text className="text-xs font-medium text-[#636363]">
                Access Level
              </Text>
              <Text className="mt-2 text-lg font-bold tracking-tight text-[#1A1A1A]">
                {isAdmin ? 'Administrator' : 'Standard User'}
              </Text>
            </View>

            <View className="rounded-2xl bg-[#F5F2E9] p-6 sm:flex-1">
              <Text className="text-xs font-medium text-[#636363]">
                Member Since
              </Text>
              <Text className="mt-2 text-lg font-bold tracking-tight text-[#1A1A1A]">
                {formatDate(profile?.created_at ?? session?.user?.created_at)}
              </Text>
            </View>
          </View>

          {/* Role-Based Access Control (Bonus) Section */}
          {isAdmin ? (
            <View className="pt-2">
              <View className="flex-row items-center justify-between pb-4">
                <View className="flex-1 pr-3">
                  <Text className="text-lg font-bold tracking-tight text-[#1A1A1A]">
                    Organization Directory
                  </Text>
                  <Text className="mt-0.5 text-sm text-[#636363]">
                    Admin-only view of registered @{ALLOWED_DOMAIN} accounts.
                  </Text>
                </View>

                <Pressable
                  onPress={loadTeamDirectory}
                  disabled={isTeamLoading}
                  accessibilityRole="button"
                  accessibilityLabel="Refresh directory"
                  className="flex-row items-center gap-1.5 rounded-lg bg-[#9F4022] px-4 py-2 hover:bg-[#88351B] active:bg-[#7A2E17]"
                >
                  <Ionicons name="refresh" size={14} color="#FFFFFF" />
                  <Text className="text-xs font-semibold text-white">
                    Refresh
                  </Text>
                </Pressable>
              </View>

              {isTeamLoading ? (
                <View className="items-center py-8">
                  <ActivityIndicator size="small" color="#9F4022" />
                  <Text className="mt-2 text-xs text-[#636363]">
                    Loading organization users...
                  </Text>
                </View>
              ) : teamError ? (
                <View className="rounded-lg bg-[#FDF2F2] p-4">
                  <Text className="text-sm text-[#912018]">{teamError}</Text>
                </View>
              ) : teamProfiles.length === 0 ? (
                <View className="rounded-2xl bg-[#F5F2E9] p-6">
                  <Text className="text-center text-sm text-[#636363]">
                    No user profiles found yet.
                  </Text>
                </View>
              ) : (
                <View className="border-t border-black/10">
                  {teamProfiles.map((member) => (
                    <View
                      key={member.id}
                      className="flex-row items-center justify-between border-b border-black/10 py-3.5"
                    >
                      <View className="flex-1 pr-3">
                        <Text className="text-sm font-semibold text-[#1A1A1A]">
                          {member.full_name || member.email.split('@')[0]}
                        </Text>
                        <Text className="mt-0.5 text-xs text-[#636363]">
                          {member.email} · Joined {formatDate(member.created_at)}
                        </Text>
                      </View>
                      <RoleBadge role={member.role} />
                    </View>
                  ))}
                </View>
              )}
            </View>
          ) : (
            <View className="rounded-2xl bg-[#F5F2E9] p-6">
              <Text className="text-base font-bold text-[#1A1A1A]">
                Workspace Permissions
              </Text>
              <Text className="mt-1.5 text-sm leading-6 text-[#636363]">
                You are signed in as a verified @{ALLOWED_DOMAIN} member.
                Administrative directory controls are restricted to accounts
                with the Admin role.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
