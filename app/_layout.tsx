import { useEffect, useRef } from 'react';
import { Stack, router, useNavigationContainerRef, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { AuthProvider, useAuth } from '@/lib/auth-context';

function RootLayoutNav() {
  const { session, loading, challenges, challengesLoading } = useAuth();
  const segments = useSegments();
  const navRef = useNavigationContainerRef();
  const onboardingTriggered = useRef(false);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!session && !inAuthGroup) {
      router.replace('/(auth)/signup');
    } else if (session && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [session, loading, segments]);

  // Navigate to onboarding when user has no challenges
  useEffect(() => {
    if (loading || challengesLoading || !session) return;
    if (challenges.length > 0 || onboardingTriggered.current) return;

    const inOnboarding = segments[0] === '(onboarding)';
    if (inOnboarding) return;

    onboardingTriggered.current = true;

    function go() {
      if (navRef.isReady()) {
        router.push('/(onboarding)/select-habit');
      } else {
        navRef.addListener('state', function handler() {
          navRef.removeListener('state', handler);
          router.push('/(onboarding)/select-habit');
        });
      }
    }
    go();
  }, [loading, challengesLoading, session, challenges, segments]);

  return (
    <>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen
          name="(onboarding)"
          options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }}
        />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
