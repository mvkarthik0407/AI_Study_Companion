import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StudyProvider, useStudy } from '@/context/StudyContext';

function RootNavigator() {
  const { theme } = useStudy();
  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StudyProvider>
        <RootNavigator />
      </StudyProvider>
    </SafeAreaProvider>
  );
}
