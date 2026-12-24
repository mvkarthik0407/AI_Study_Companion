import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Radius, Spacing } from '@/constants/theme';
import { useStudy } from '@/context/StudyContext';
import { chunkTextIntoDocument, pickAndParseDocument } from '@/services/pdfParser';

interface DocumentModalProps {
  visible: boolean;
  onClose: () => void;
}

export function DocumentModal({ visible, onClose }: DocumentModalProps) {
  const { theme, addDocument } = useStudy();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handlePickFile = async () => {
    setLoading(true);
    setStatusMessage(null);
    try {
      const res = await pickAndParseDocument();
      if (res.canceled) {
        setLoading(false);
        return;
      }
      if (res.document) {
        addDocument(res.document);
        resetAndClose();
        return;
      }
      if (res.needsManualPaste) {
        setTitle((res.fileName ?? 'Study Material').replace(/\.[^/.]+$/, ''));
        setStatusMessage(
          `Selected "${res.fileName}". This PDF uses compressed/scanned streams — paste key excerpts below to index it for AI chat & quizzes.`
        );
      }
    } catch {
      setStatusMessage('Could not read file. You can paste your study notes below instead.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFromText = () => {
    if (!title.trim() || !notes.trim()) {
      setStatusMessage('Please enter both a title and study content.');
      return;
    }
    const doc = chunkTextIntoDocument({
      title: title.trim(),
      subject: subject.trim() || 'General Studies',
      fileName: `${title.trim().replace(/\s+/g, '_')}.pdf`,
      rawText: notes.trim(),
    });
    addDocument(doc);
    resetAndClose();
  };

  const resetAndClose = () => {
    setTitle('');
    setSubject('');
    setNotes('');
    setStatusMessage(null);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={resetAndClose}>
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: theme.text }]}>Add Study Material</Text>
            <Pressable onPress={resetAndClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={theme.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            <Pressable
              onPress={handlePickFile}
              disabled={loading}
              style={[
                styles.uploadBox,
                { backgroundColor: theme.primarySoft, borderColor: theme.primary },
              ]}
            >
              {loading ? (
                <ActivityIndicator color={theme.primary} />
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={32} color={theme.primary} />
                  <Text style={[styles.uploadTitle, { color: theme.primary }]}>
                    Upload PDF, TXT, or Markdown
                  </Text>
                  <Text style={[styles.uploadHint, { color: theme.textSecondary }]}>
                    Tap to select a file from your device
                  </Text>
                </>
              )}
            </Pressable>

            {statusMessage ? (
              <View style={[styles.notice, { backgroundColor: theme.warningSoft }]}>
                <Text style={[styles.noticeText, { color: theme.warning }]}>{statusMessage}</Text>
              </View>
            ) : null}

            <View style={styles.dividerRow}>
              <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
              <Text style={[styles.dividerText, { color: theme.textMuted }]}>OR PASTE NOTES</Text>
              <View style={[styles.dividerLine, { backgroundColor: theme.border }]} />
            </View>

            <Text style={[styles.label, { color: theme.textSecondary }]}>Document Title</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="e.g., Quantum Computing Basics"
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

            <Text style={[styles.label, { color: theme.textSecondary }]}>Subject</Text>
            <TextInput
              value={subject}
              onChangeText={setSubject}
              placeholder="e.g., Physics, Computer Science"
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

            <Text style={[styles.label, { color: theme.textSecondary }]}>
              Lecture Notes / PDF Text
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
              placeholder="Paste paragraphs from your textbook, slides, or lecture notes..."
              placeholderTextColor={theme.textMuted}
              style={[
                styles.textArea,
                {
                  color: theme.text,
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.border,
                },
              ]}
            />

            <Pressable
              onPress={handleCreateFromText}
              style={[styles.submitBtn, { backgroundColor: theme.primary }]}
            >
              <Ionicons name="sparkles" size={18} color="#FFFFFF" />
              <Text style={styles.submitText}>Index for AI Chat & Quizzes</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: Radius.lg,
    borderTopRightRadius: Radius.lg,
    borderWidth: 1,
    maxHeight: '88%',
    padding: Spacing.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  body: {
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  uploadBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: Radius.md,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: 6,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  uploadHint: {
    fontSize: 12,
  },
  notice: {
    padding: Spacing.sm,
    borderRadius: Radius.sm,
  },
  noticeText: {
    fontSize: 12,
    lineHeight: 17,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: Spacing.xs,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: Radius.sm,
    padding: 12,
    fontSize: 14,
    minHeight: 120,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: Radius.sm,
    marginTop: Spacing.sm,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
