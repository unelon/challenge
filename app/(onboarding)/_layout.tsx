import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="select-habit" />
      <Stack.Screen name="set-duration" />
    </Stack>
  );
}
