import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '@/components/GlassCard';
import { Radius, Spacing } from '@/constants/theme';
import { useStudy } from '@/context/StudyContext';
import { AIProvider } from '@/types/study';

const PROVIDERS: { id: AIProvider; label: string; desc: string }[] = [
  { id: 'local', label: 'Offline RAG', desc: '100% private & free' },
  { id: 'gemini', label: 'Gemini 2.5', desc: 'Google AI API key' },
  { id: 'openai', label: 'OpenAI', desc: 'GPT-4o-mini API key' },
];

export default function SettingsScreen() {
  const { theme, profile, updateProfile, resetAllData } = useStudy();
  const [savedNotice, setSavedNotice] = useState(false);

  const handleReset = () => {
    Alert.alert(
      'Reset Study Data',
      'Restore sample PDFs, quiz history, and study plan?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetAllData();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.text }]}>Profile & AI Engine</Text>

        {/* Profile */}
        <GlassCard style={styles.card}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>STUDENT PROFILE</Text>
          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Name</Text>
          <TextInput
            value={profile.name}
            onChangeText={(name) => updateProfile({ name })}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
              },
            ]}
          />

          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>Study Goal</Text>
          <TextInput
            value={profile.goal}
            onChangeText={(goal) => updateProfile({ goal })}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
              },
            ]}
          />

          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
            Daily Study Target (minutes)
          </Text>
          <TextInput
            value={String(profile.dailyTargetMinutes)}
            keyboardType="number-pad"
            onChangeText={(val) => {
              const parsed = parseInt(val, 10);
              if (!Number.isNaN(parsed) && parsed > 0) {
                updateProfile({ dailyTargetMinutes: parsed });
              }
            }}
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
              },
            ]}
          />
        </GlassCard>

        {/* AI Engine */}
        <GlassCard style={styles.card}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>AI BACKEND</Text>
          <View style={styles.providerGrid}>
            {PROVIDERS.map((p) => {
              const active = profile.aiProvider === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => updateProfile({ aiProvider: p.id })}
                  style={[
                    styles.providerCard,
                    {
                      backgroundColor: active ? theme.primarySoft : theme.surfaceElevated,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.providerTitle,
                      { color: active ? theme.primary : theme.text },
                    ]}
                  >
                    {p.label}
                  </Text>
                  <Text style={[styles.providerDesc, { color: theme.textMuted }]}>{p.desc}</Text>
                </Pressable>
              );
            })}
          </View>

          {profile.aiProvider !== 'local' ? (
            <>
              <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
                {profile.aiProvider === 'gemini' ? 'Gemini API Key' : 'OpenAI API Key'}
              </Text>
              <TextInput
                value={profile.apiKey}
                onChangeText={(apiKey) => {
                  updateProfile({ apiKey });
                  setSavedNotice(true);
                  setTimeout(() => setSavedNotice(false), 1800);
                }}
                secureTextEntry
                placeholder="Paste your API key (stored locally on device)"
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.border,
                  },
                ]}
              />
              {savedNotice ? (
                <Text style={[styles.savedText, { color: theme.success }]}>
                  Saved locally to AsyncStorage
                </Text>
              ) : null}
            </>
          ) : null}
        </GlassCard>

        {/* Appearance */}
        <GlassCard style={styles.switchRow}>
          <View style={styles.switchLeft}>
            <Ionicons
              name={profile.darkMode ? 'moon' : 'sunny'}
              size={20}
              color={theme.primary}
            />
            <View>
              <Text style={[styles.switchTitle, { color: theme.text }]}>Dark Mode</Text>
              <Text style={[styles.switchSub, { color: theme.textMuted }]}>
                Midnight Slate academic theme
              </Text>
            </View>
          </View>
          <Switch
            value={profile.darkMode}
            onValueChange={(darkMode) => updateProfile({ darkMode })}
            trackColor={{ false: theme.surfaceHighlight, true: theme.primary }}
          />
        </GlassCard>

        {/* Reset */}
        <Pressable
          onPress={handleReset}
          style={[styles.resetBtn, { backgroundColor: theme.dangerSoft, borderColor: theme.danger }]}
        >
          <Ionicons name="refresh-circle-outline" size={18} color={theme.danger} />
          <Text style={[styles.resetText, { color: theme.danger }]}>Reset Demo Study Data</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: Spacing.lg, paddingBottom: 40, gap: Spacing.md },
  title: { fontSize: 22, fontWeight: '800' },
  card: { gap: Spacing.sm },
  sectionLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  input: {
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  providerGrid: { flexDirection: 'row', gap: 8, marginTop: 4 },
  providerCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Radius.sm,
    padding: 10,
    gap: 3,
  },
  providerTitle: { fontSize: 13, fontWeight: '800' },
  providerDesc: { fontSize: 10 },
  savedText: { fontSize: 11, fontWeight: '600' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  switchTitle: { fontSize: 15, fontWeight: '700' },
  switchSub: { fontSize: 12 },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: Radius.sm,
    borderWidth: 1,
    marginTop: 6,
  },
  resetText: { fontSize: 14, fontWeight: '700' },
});
