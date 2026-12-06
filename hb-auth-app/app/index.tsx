import React from 'react';
import { Redirect } from 'expo-router';

import { LoadingScreen } from '@/src/components/LoadingScreen';
import { useAuth } from '@/src/context/AuthContext';

export default function IndexRoute() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen message="Checking authentication..." />;
  }

  return <Redirect href={session ? '/dashboard' : '/login'} />;
}
