import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { Platform } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { ALLOWED_DOMAINS, DOMAIN_ERROR_MESSAGE } from '../constants/auth';
import { isAllowedDomain } from '../lib/domainValidator';
import { supabase } from '../lib/supabase';
import type { UserProfile } from '../types/auth';

WebBrowser.maybeCompleteAuthSession();

interface AuthContextValue {
  session: Session | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isAuthInProgress: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapAuthErrorMessage(
  errorCode?: string | null,
  errorDescription?: string | null
): string {
  const combined = `${errorCode ?? ''} ${errorDescription ?? ''}`.toLowerCase();

  if (
    errorCode === 'access_denied' ||
    combined.includes('domain') ||
    combined.includes('restricted') ||
    combined.includes('official') ||
    ALLOWED_DOMAINS.some((domain) => combined.includes(domain.toLowerCase())) ||
    combined.includes('before user created') ||
    combined.includes('hook')
  ) {
    return DOMAIN_ERROR_MESSAGE;
  }

  return errorDescription || errorCode || 'Authentication failed. Please try again.';
}

function getParamAsString(
  value: string | string[] | undefined | null
): string | null {
  if (typeof value === 'string') {
    return value;
  }
  if (Array.isArray(value) && typeof value[0] === 'string') {
    return value[0];
  }
  return null;
}

function extractWebAuthError(): string | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return null;
  }

  const searchParams = new URLSearchParams(window.location.search);
  const rawHash = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(rawHash);

  const errorCode = searchParams.get('error') ?? hashParams.get('error');
  const errorDescription =
    searchParams.get('error_description') ?? hashParams.get('error_description');

  if (!errorCode && !errorDescription) {
    return null;
  }

  // Clean error query/hash parameters from the address bar after reading them.
  window.history.replaceState({}, document.title, window.location.pathname);

  return mapAuthErrorMessage(errorCode, errorDescription);
}

function parseMobileCallbackUrl(url: string): {
  code: string | null;
  errorCode: string | null;
  errorDescription: string | null;
} {
  const parsed = Linking.parse(url);
  const query = parsed.queryParams ?? {};

  const hashIndex = url.indexOf('#');
  const hashParams =
    hashIndex >= 0 ? new URLSearchParams(url.slice(hashIndex + 1)) : null;

  const code = getParamAsString(query.code) ?? hashParams?.get('code') ?? null;
  const errorCode =
    getParamAsString(query.error) ?? hashParams?.get('error') ?? null;
  const errorDescription =
    getParamAsString(query.error_description) ??
    hashParams?.get('error_description') ??
    null;

  return { code, errorCode, errorDescription };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthInProgress, setIsAuthInProgress] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async (userId: string): Promise<UserProfile | null> => {
    const { data, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (profileError) {
      return null;
    }

    return data as UserProfile;
  }, []);

  const applySession = useCallback(
    async (nextSession: Session | null, isMounted: () => boolean) => {
      if (!nextSession) {
        if (isMounted()) {
          setSession(null);
          setProfile(null);
        }
        return;
      }

      // Client-side domain verification (defense-in-depth alongside Supabase Auth Hook).
      if (!isAllowedDomain(nextSession.user?.email)) {
        await supabase.auth.signOut();
        if (isMounted()) {
          setSession(null);
          setProfile(null);
          setError(DOMAIN_ERROR_MESSAGE);
        }
        return;
      }

      if (isMounted()) {
        setSession(nextSession);
        setError(null);
      }

      const userProfile = await fetchProfile(nextSession.user.id);
      if (isMounted()) {
        setProfile(userProfile);
      }
    },
    [fetchProfile]
  );

  useEffect(() => {
    let mounted = true;
    const isMounted = () => mounted;

    const webError = extractWebAuthError();
    if (webError) {
      setError(webError);
    }

    const initializeAuth = async () => {
      try {
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) {
          if (isMounted() && !webError) {
            setError(mapAuthErrorMessage(sessionError.message, sessionError.message));
          }
          return;
        }
        await applySession(data.session, isMounted);
      } finally {
        if (isMounted()) {
          setIsLoading(false);
        }
      }
    };

    void initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void applySession(nextSession, isMounted);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [applySession]);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    setIsAuthInProgress(true);

    try {
      if (Platform.OS === 'web') {
        const redirectTo =
          typeof window !== 'undefined' ? window.location.origin : undefined;

        const { error: oauthError } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo,
            queryParams: {
              prompt: 'select_account',
            },
          },
        });

        if (oauthError) {
          setError(mapAuthErrorMessage(oauthError.message, oauthError.message));
        }
        return;
      }

      const redirectTo = Linking.createURL('login', { scheme: 'hbplusapp' });

      const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          skipBrowserRedirect: true,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });

      if (oauthError || !data?.url) {
        setError(
          mapAuthErrorMessage(oauthError?.message, oauthError?.message) ||
            'Unable to start Google Sign-In.'
        );
        return;
      }

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

      if (result.type !== 'success' || !result.url) {
        // User cancelled or dismissed the OAuth prompt; do not display a domain error.
        return;
      }

      const { code, errorCode, errorDescription } = parseMobileCallbackUrl(result.url);

      if (errorCode || errorDescription) {
        setError(mapAuthErrorMessage(errorCode, errorDescription));
        return;
      }

      if (!code) {
        setError('Authentication could not be completed. No authorization code received.');
        return;
      }

      const { data: exchangeData, error: exchangeError } =
        await supabase.auth.exchangeCodeForSession(code);

      if (exchangeError) {
        setError(mapAuthErrorMessage(exchangeError.message, exchangeError.message));
        return;
      }

      await applySession(exchangeData.session, () => true);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unexpected error during sign-in.';
      setError(message);
    } finally {
      setIsAuthInProgress(false);
    }
  }, [applySession]);

  const signOut = useCallback(async () => {
    setError(null);
    const { error: signOutError } = await supabase.auth.signOut();
    setSession(null);
    setProfile(null);

    if (signOutError) {
      setError(signOutError.message);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        profile,
        isLoading,
        isAuthInProgress,
        error,
        signInWithGoogle,
        signOut,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
