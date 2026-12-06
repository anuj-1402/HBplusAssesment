import React from 'react';
import { Redirect, Stack } from 'expo-router';

import { LoadingScreen } from '@/src/components/LoadingScreen';
import { useAuth } from '@/src/context/AuthContext';
import { isAllowedDomain } from '@/src/lib/domainValidator';

export default function ProtectedAppLayout() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen message="Verifying access..." />;
  }

  if (!session || !isAllowedDomain(session.user?.email)) {
    return <Redirect href="/login" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
