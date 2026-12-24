import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';
import { DocumentChunk, StudyDocument } from '@/types/study';

const DOC_COLORS = ['#6366F1', '#06B6D4', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were',
  'will', 'have', 'has', 'had', 'not', 'but', 'can', 'into', 'which', 'their',
  'they', 'about', 'there', 'when', 'where', 'what', 'how', 'more', 'also',
  'than', 'then', 'such', 'these', 'those', 'some', 'each', 'only', 'other',
]);

function extractKeywords(text: string, limit = 7): string[] {
  const counts = new Map<string, number>();
  const words = text.toLowerCase().match(/[a-z]{4,}/g) ?? [];
  for (const w of words) {
    if (STOP_WORDS.has(w)) continue;
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

/**
 * Extracts readable text from raw PDF bytes/string when text streams are uncompressed,
 * or returns plain text directly for .txt/.md files.
 */
function extractReadableTextFromPdfRaw(raw: string): string {
  // Check if it looks like a PDF header
  if (!raw.startsWith('%PDF')) {
    return raw;
  }

  // Extract parenthesized PDF text strings inside Tj / TJ operators
  const extractedParts: string[] = [];
  const tjMatches = raw.matchAll(/\(([^()\\]{3,200})\)\s*Tj/g);
  for (const m of tjMatches) {
    const cleaned = m[1].replace(/[^\x20-\x7E]/g, ' ').trim();
    if (cleaned.length > 2) extractedParts.push(cleaned);
  }

  const tjArrayMatches = raw.matchAll(/\[(.*?)\]\s*TJ/gs);
  for (const m of tjArrayMatches) {
    const inner = [...m[1].matchAll(/\(([^()\\]{2,150})\)/g)].map((x) => x[1]).join('');
    const cleaned = inner.replace(/[^\x20-\x7E]/g, ' ').trim();
    if (cleaned.length > 2) extractedParts.push(cleaned);
  }

  if (extractedParts.length >= 6) {
    return extractedParts.join(' ');
  }

  // Fallback: pull readable English-like runs from uncompressed PDF objects
  const readableRuns = raw.match(/[A-Za-z][A-Za-z0-9 ,.;:()'%-]{25,}/g) ?? [];
  const filtered = readableRuns.filter(
    (line) =>
      !line.includes('obj') &&
      !line.includes('endobj') &&
      !line.includes('FlateDecode') &&
      !line.includes('FontDescriptor') &&
      !line.includes('MediaBox')
  );

  return filtered.join('\n');
}

export function chunkTextIntoDocument(params: {
  title: string;
  subject: string;
  fileName: string;
  rawText: string;
}): StudyDocument {
  const normalized = params.rawText
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const paragraphs = normalized
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 20);

  const chunks: DocumentChunk[] = [];
  const chunkSize = 480;

  if (paragraphs.length === 0) {
    const fallbackText =
      normalized.length > 0
        ? normalized
        : `Uploaded study material "${params.title}". Use the AI Tutor to ask questions or add key notes for deeper analysis.`;
    chunks.push({
      id: `chunk-${Date.now()}-1`,
      pageNumber: 1,
      heading: 'Section 1: Overview',
      content: fallbackText.slice(0, 800),
      keywords: extractKeywords(fallbackText),
    });
  } else {
    let buffer = '';
    let page = 1;
    for (const para of paragraphs) {
      if ((buffer + '\n' + para).length > chunkSize && buffer.length > 0) {
        const firstLine = buffer.split('\n')[0].slice(0, 48);
        chunks.push({
          id: `chunk-${Date.now()}-${chunks.length + 1}`,
          pageNumber: page,
          heading: `Page ${page}: ${firstLine}${firstLine.length >= 48 ? '...' : ''}`,
          content: buffer.trim(),
          keywords: extractKeywords(buffer),
        });
        buffer = para;
        page += 1;
      } else {
        buffer = buffer ? `${buffer}\n${para}` : para;
      }
    }
    if (buffer.trim().length > 0) {
      const firstLine = buffer.split('\n')[0].slice(0, 48);
      chunks.push({
        id: `chunk-${Date.now()}-${chunks.length + 1}`,
        pageNumber: page,
        heading: `Page ${page}: ${firstLine}${firstLine.length >= 48 ? '...' : ''}`,
        content: buffer.trim(),
        keywords: extractKeywords(buffer),
      });
    }
  }

  const allText = chunks.map((c) => c.content).join(' ');
  const keyConcepts = extractKeywords(allText, 6).map(
    (k) => k.charAt(0).toUpperCase() + k.slice(1)
  );

  const summary =
    chunks[0]?.content.slice(0, 220) + (chunks[0]?.content.length > 220 ? '...' : '');

  return {
    id: `doc-${Date.now()}`,
    title: params.title,
    subject: params.subject,
    fileName: params.fileName,
    pageCount: Math.max(chunks.length, 1),
    uploadedAt: new Date().toISOString(),
    summary,
    keyConcepts: keyConcepts.length > 0 ? keyConcepts : ['Core Concepts', 'Study Notes'],
    chunks,
    masteryScore: 25,
    color: DOC_COLORS[Math.floor(Math.random() * DOC_COLORS.length)],
  };
}

export async function pickAndParseDocument(): Promise<{
  document?: StudyDocument;
  canceled?: boolean;
  needsManualPaste?: boolean;
  fileName?: string;
}> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'text/plain', 'text/markdown', 'text/*'],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return { canceled: true };
  }

  const asset = result.assets[0];
  let rawContent = '';

  try {
    if (Platform.OS === 'web') {
      const response = await fetch(asset.uri);
      rawContent = await response.text();
    } else {
      const file = new File(asset.uri);
      rawContent = await file.text();
    }
  } catch {
    return {
      needsManualPaste: true,
      fileName: asset.name,
    };
  }

  const extracted = extractReadableTextFromPdfRaw(rawContent);
  if (extracted.trim().length < 40) {
    // Compressed/scanned PDF — let the UI prompt user to paste key text or confirm stub
    return {
      needsManualPaste: true,
      fileName: asset.name,
    };
  }

  const cleanTitle = asset.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
  const doc = chunkTextIntoDocument({
    title: cleanTitle,
    subject: 'Uploaded Material',
    fileName: asset.name,
    rawText: extracted,
  });

  return { document: doc };
}
