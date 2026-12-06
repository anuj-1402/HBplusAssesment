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
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView contentContainerClassName="items-center px-4 py-6 sm:px-6">
        <View className="w-full max-w-4xl gap-6">
          {/* Top Navigation Bar */}
          <View className="flex-row items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
                <Ionicons name="grid-outline" size={20} color="#ffffff" />
              </View>
              <View>
                <Text className="text-lg font-bold text-slate-900">
                  Dashboard
                </Text>
                <Text className="text-xs font-medium text-slate-500">
                  @{ALLOWED_DOMAIN} Workspace
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleSignOut}
              disabled={isSigningOut}
              accessibilityRole="button"
              accessibilityLabel="Logout"
              className={`flex-row items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 ${
                isSigningOut ? 'opacity-60' : 'active:bg-slate-200'
              }`}
            >
              {isSigningOut ? (
                <ActivityIndicator size="small" color="#334155" />
              ) : (
                <Ionicons name="log-out-outline" size={18} color="#334155" />
              )}
              <Text className="text-sm font-semibold text-slate-700">
                {isSigningOut ? 'Logging out...' : 'Logout'}
              </Text>
            </Pressable>
          </View>

          {/* Authenticated User Profile Card */}
          <View className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <View className="flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <View className="flex-row items-center gap-4">
                {avatarUrl && !avatarFailed ? (
                  <Image
                    source={{ uri: avatarUrl }}
                    onError={() => setAvatarFailed(true)}
                    className="h-16 w-16 rounded-full border border-slate-200 bg-slate-100"
                  />
                ) : (
                  <View className="h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                    <Text className="text-xl font-bold text-blue-700">
                      {getInitials(fullName, email)}
                    </Text>
                  </View>
                )}

                <View className="flex-1">
                  <Text className="text-xl font-bold text-slate-900">
                    {fullName}
                  </Text>
                  <Text className="mt-0.5 text-sm text-slate-500">{email}</Text>

                  <View className="mt-2.5 flex-row flex-wrap items-center gap-2">
                    <View className="flex-row items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1">
                      <Ionicons
                        name="checkmark-circle"
                        size={13}
                        color="#1d4ed8"
                      />
                      <Text className="text-xs font-semibold text-blue-700">
                        Verified @{ALLOWED_DOMAIN}
                      </Text>
                    </View>
                    <RoleBadge role={role} />
                  </View>
                </View>
              </View>
            </View>

            <View className="mt-6 flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row">
              <View className="rounded-xl bg-slate-50 p-3.5 sm:flex-1">
                <Text className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Auth Provider
                </Text>
                <Text className="mt-1 text-sm font-semibold text-slate-800">
                  Google OAuth 2.0
                </Text>
              </View>

              <View className="rounded-xl bg-slate-50 p-3.5 sm:flex-1">
                <Text className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Access Level
                </Text>
                <Text className="mt-1 text-sm font-semibold text-slate-800">
                  {isAdmin ? 'Administrator' : 'Standard User'}
                </Text>
              </View>

              <View className="rounded-xl bg-slate-50 p-3.5 sm:flex-1">
                <Text className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Member Since
                </Text>
                <Text className="mt-1 text-sm font-semibold text-slate-800">
                  {formatDate(profile?.created_at ?? session?.user?.created_at)}
                </Text>
              </View>
            </View>
          </View>

          {/* Role-Based Access Control (Bonus) Section */}
          {isAdmin ? (
            <View className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <View className="flex-row items-center justify-between">
                <View className="flex-1 pr-3">
                  <Text className="text-base font-bold text-slate-900">
                    Admin Panel — Organization Directory
                  </Text>
                  <Text className="mt-1 text-xs text-slate-500">
                    Visible only to Admin accounts (enforced by Supabase RLS).
                  </Text>
                </View>

                <Pressable
                  onPress={loadTeamDirectory}
                  disabled={isTeamLoading}
                  accessibilityRole="button"
                  accessibilityLabel="Refresh directory"
                  className="flex-row items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 active:bg-slate-200"
                >
                  <Ionicons name="refresh" size={15} color="#334155" />
                  <Text className="text-xs font-semibold text-slate-700">
                    Refresh
                  </Text>
                </Pressable>
              </View>

              {isTeamLoading ? (
                <View className="items-center py-8">
                  <ActivityIndicator size="small" color="#2563eb" />
                  <Text className="mt-2 text-xs text-slate-500">
                    Loading organization users...
                  </Text>
                </View>
              ) : teamError ? (
                <View className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                  <Text className="text-sm text-red-700">{teamError}</Text>
                </View>
              ) : teamProfiles.length === 0 ? (
                <View className="mt-4 rounded-xl bg-slate-50 p-5">
                  <Text className="text-center text-sm text-slate-500">
                    No user profiles found yet.
                  </Text>
                </View>
              ) : (
                <View className="mt-4 gap-2.5">
                  {teamProfiles.map((member) => (
                    <View
                      key={member.id}
                      className="flex-row items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                    >
                      <View className="flex-1 pr-3">
                        <Text className="text-sm font-semibold text-slate-900">
                          {member.full_name || member.email.split('@')[0]}
                        </Text>
                        <Text className="text-xs text-slate-500">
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
            <View className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <View className="flex-row items-start gap-3">
                <View className="mt-0.5 h-9 w-9 items-center justify-center rounded-xl bg-emerald-50">
                  <Ionicons
                    name="shield-outline"
                    size={18}
                    color="#047857"
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-bold text-slate-900">
                    Standard Workspace Access
                  </Text>
                  <Text className="mt-1 text-sm leading-5 text-slate-500">
                    You are signed in as a verified @{ALLOWED_DOMAIN} member.
                    Administrative directory controls are restricted to accounts
                    with the Admin role.
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
