import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DocumentModal } from '@/components/DocumentModal';
import { GlassCard } from '@/components/GlassCard';
import { Radius, Spacing } from '@/constants/theme';
import { useStudy } from '@/context/StudyContext';
import { askDocumentAI } from '@/services/aiEngine';
import { ChatMessage } from '@/types/study';

const SUGGESTED_PROMPTS = [
  'Summarize the key concepts',
  'Explain the main mechanism step-by-step',
  'What are the most important terms for an exam?',
];

export default function ChatScreen() {
  const {
    theme,
    profile,
    documents,
    activeDocument,
    activeDocumentId,
    setActiveDocumentId,
    messages,
    addMessage,
    clearMessagesForDoc,
  } = useStudy();

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [uploadVisible, setUploadVisible] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const docMessages = useMemo(
    () => messages.filter((m) => m.documentId === activeDocument?.id),
    [messages, activeDocument?.id]
  );

  const handleSend = async (customText?: string) => {
    const query = (customText ?? input).trim();
    if (!query || !activeDocument || sending) return;

    if (!customText) setInput('');

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      documentId: activeDocument.id,
      role: 'user',
      content: query,
      timestamp: new Date().toISOString(),
    };
    addMessage(userMsg);
    setSending(true);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);

    try {
      const reply = await askDocumentAI({
        query,
        document: activeDocument,
        provider: profile.aiProvider,
        apiKey: profile.apiKey,
      });

      const assistantMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        documentId: activeDocument.id,
        role: 'assistant',
        content: reply.content,
        citations: reply.citations,
        isAiPowered: reply.isAiPowered,
        timestamp: new Date().toISOString(),
      };
      addMessage(assistantMsg);
    } finally {
      setSending(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      >
        {/* Top Header */}
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <View>
            <Text style={[styles.headerTitle, { color: theme.text }]}>PDF AI Tutor</Text>
            <Text style={[styles.headerSub, { color: theme.textMuted }]}>
              {profile.aiProvider === 'local'
                ? 'Offline RAG Engine • Grounded Citations'
                : `${profile.aiProvider.toUpperCase()} Live AI • Grounded Citations`}
            </Text>
          </View>
          <View style={styles.headerActions}>
            {activeDocument && docMessages.length > 0 ? (
              <Pressable
                onPress={() => clearMessagesForDoc(activeDocument.id)}
                style={[styles.iconBtn, { backgroundColor: theme.surfaceElevated }]}
              >
                <Ionicons name="trash-outline" size={18} color={theme.textSecondary} />
              </Pressable>
            ) : null}
            <Pressable
              onPress={() => setUploadVisible(true)}
              style={[styles.addBtn, { backgroundColor: theme.primary }]}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.addBtnText}>PDF</Text>
            </Pressable>
          </View>
        </View>

        {/* Document Selector */}
        <View style={styles.docBarWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.docBar}
          >
            {documents.map((doc) => {
              const selected = doc.id === activeDocumentId;
              return (
                <Pressable
                  key={doc.id}
                  onPress={() => setActiveDocumentId(doc.id)}
                  style={[
                    styles.docChip,
                    {
                      backgroundColor: selected ? theme.primarySoft : theme.surface,
                      borderColor: selected ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <View style={[styles.dot, { backgroundColor: doc.color }]} />
                  <Text
                    style={[
                      styles.docChipText,
                      { color: selected ? theme.primary : theme.textSecondary },
                    ]}
                    numberOfLines={1}
                  >
                    {doc.title}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Chat Feed */}
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
        >
          {activeDocument ? (
            <GlassCard style={styles.contextCard}>
              <View style={styles.contextTop}>
                <Ionicons name="document-text" size={16} color={activeDocument.color} />
                <Text style={[styles.contextTitle, { color: theme.text }]}>
                  {activeDocument.fileName}
                </Text>
              </View>
              <Text style={[styles.contextSummary, { color: theme.textSecondary }]}>
                {activeDocument.summary}
              </Text>
              <View style={styles.conceptRow}>
                {activeDocument.keyConcepts.slice(0, 4).map((c) => (
                  <View
                    key={c}
                    style={[styles.conceptTag, { backgroundColor: theme.surfaceHighlight }]}
                  >
                    <Text style={[styles.conceptText, { color: theme.textSecondary }]}>{c}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>
          ) : null}

          {docMessages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <View
                key={msg.id}
                style={[
                  styles.bubbleWrap,
                  isUser ? styles.bubbleRight : styles.bubbleLeft,
                ]}
              >
                <View
                  style={[
                    styles.bubble,
                    isUser
                      ? { backgroundColor: theme.primary }
                      : {
                          backgroundColor: theme.surface,
                          borderColor: theme.border,
                          borderWidth: 1,
                        },
                  ]}
                >
                  <Text
                    style={[
                      styles.msgText,
                      { color: isUser ? '#FFFFFF' : theme.text },
                    ]}
                  >
                    {msg.content}
                  </Text>

                  {msg.citations && msg.citations.length > 0 ? (
                    <View style={[styles.citationsBox, { borderTopColor: theme.border }]}>
                      <Text style={[styles.citationsLabel, { color: theme.textMuted }]}>
                        SOURCES
                      </Text>
                      {msg.citations.map((cit) => (
                        <View
                          key={cit.chunkId}
                          style={[
                            styles.citationChip,
                            { backgroundColor: theme.surfaceElevated },
                          ]}
                        >
                          <Text style={[styles.citationPage, { color: theme.accent }]}>
                            p. {cit.pageNumber}
                          </Text>
                          <Text
                            style={[styles.citationHeading, { color: theme.textSecondary }]}
                            numberOfLines={1}
                          >
                            {cit.heading}
                          </Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })}

          {sending ? (
            <View style={[styles.bubbleWrap, styles.bubbleLeft]}>
              <View
                style={[
                  styles.bubble,
                  { backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1 },
                ]}
              >
                <View style={styles.typingRow}>
                  <ActivityIndicator size="small" color={theme.primary} />
                  <Text style={[styles.typingText, { color: theme.textMuted }]}>
                    Analyzing PDF sections...
                  </Text>
                </View>
              </View>
            </View>
          ) : null}
        </ScrollView>

        {/* Suggested Prompts */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.suggestions}
          style={styles.suggestionsWrap}
        >
          {SUGGESTED_PROMPTS.map((p) => (
            <Pressable
              key={p}
              onPress={() => handleSend(p)}
              style={[
                styles.suggestionChip,
                { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.suggestionText, { color: theme.textSecondary }]}>{p}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Input Bar */}
        <View
          style={[
            styles.inputBar,
            { backgroundColor: theme.surface, borderTopColor: theme.border },
          ]}
        >
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask anything about this PDF..."
            placeholderTextColor={theme.textMuted}
            style={[
              styles.textInput,
              { backgroundColor: theme.surfaceElevated, color: theme.text },
            ]}
            onSubmitEditing={() => handleSend()}
            returnKeyType="send"
          />
          <Pressable
            onPress={() => handleSend()}
            disabled={!input.trim() || sending}
            style={[
              styles.sendBtn,
              {
                backgroundColor:
                  input.trim() && !sending ? theme.primary : theme.surfaceHighlight,
              },
            ]}
          >
            <Ionicons
              name="arrow-up"
              size={20}
              color={input.trim() && !sending ? '#FFFFFF' : theme.textMuted}
            />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <DocumentModal visible={uploadVisible} onClose={() => setUploadVisible(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  headerSub: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  docBarWrap: { maxHeight: 52 },
  docBar: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 10,
    gap: 8,
  },
  docChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
    maxWidth: 200,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  docChipText: { fontSize: 12, fontWeight: '700' },
  chatContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
    paddingBottom: 20,
  },
  contextCard: { gap: 8 },
  contextTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  contextTitle: { fontSize: 13, fontWeight: '700' },
  contextSummary: { fontSize: 12, lineHeight: 18 },
  conceptRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  conceptTag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.sm },
  conceptText: { fontSize: 11, fontWeight: '600' },
  bubbleWrap: { flexDirection: 'row' },
  bubbleLeft: { justifyContent: 'flex-start' },
  bubbleRight: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '86%',
    borderRadius: Radius.md,
    padding: 13,
    gap: 8,
  },
  msgText: { fontSize: 14, lineHeight: 21 },
  citationsBox: {
    borderTopWidth: 1,
    paddingTop: 8,
    gap: 5,
  },
  citationsLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  citationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: Radius.sm,
  },
  citationPage: { fontSize: 11, fontWeight: '800' },
  citationHeading: { fontSize: 11, flex: 1 },
  typingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typingText: { fontSize: 13 },
  suggestionsWrap: { maxHeight: 44 },
  suggestions: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 8,
    gap: 8,
    alignItems: 'center',
  },
  suggestionChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  suggestionText: { fontSize: 12, fontWeight: '600' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  textInput: {
    flex: 1,
    borderRadius: Radius.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
