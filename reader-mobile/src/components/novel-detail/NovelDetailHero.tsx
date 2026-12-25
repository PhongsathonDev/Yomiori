import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { HardDrive, Play } from 'lucide-react-native';
import { ChapterListItem, Novel, ReadingProgress } from '../../types';
import { ThemeColors } from '../../theme/colors';
import { BookCover } from '../BookCover';

interface NovelDetailHeroProps {
  novel: Novel;
  themeColors: ThemeColors;
  downloadedCount: number;
  totalChapters: number;
  chaptersLoading?: boolean;
  readingProgress: ReadingProgress | null;
  resumeChapter?: ChapterListItem;
  firstChapter?: ChapterListItem;
  onStartOrResume: () => void;
  onOpenOfflineStorage: () => void;
  onOpenTranslationSource: () => void;
}

export const NovelDetailHero: React.FC<NovelDetailHeroProps> = ({
  novel,
  themeColors,
  downloadedCount,
  totalChapters,
  chaptersLoading,
  readingProgress,
  resumeChapter,
  firstChapter,
  onStartOrResume,
  onOpenOfflineStorage,
  onOpenTranslationSource,
}) => {
  const [synopsisExpanded, setSynopsisExpanded] = useState(false);
  const canRead = Boolean(resumeChapter || firstChapter);
  const primaryLabel = resumeChapter
    ? `อ่านต่อ · ตอนที่ ${resumeChapter.chapterNumber}${readingProgress ? ` (${Math.round(readingProgress.scrollPercent)}%)` : ''}`
    : firstChapter
      ? `เริ่มอ่าน · ตอนที่ ${firstChapter.chapterNumber}`
      : chaptersLoading
        ? 'กำลังโหลดตอน...'
        : 'ยังไม่มีตอนให้อ่าน';

  return (
    <View style={styles.root}>
      <View style={styles.novelInfoCard}>
        <BookCover uri={novel.coverUrl} style={styles.coverImage} />

        <View style={styles.infoRight}>
          <Text style={[styles.title, { color: themeColors.text }]}>{novel.title}</Text>
          <Text style={[styles.metaText, { color: themeColors.textMuted }]} numberOfLines={2}>
            ผู้แต่ง: {novel.author}
          </Text>
          <Text style={[styles.metaText, { color: themeColors.textMuted }]} numberOfLines={2}>
            ผู้แปล: {novel.translator || 'ไม่ระบุ'}
          </Text>
          {novel.translationSource ? (
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`เปิดแหล่งแปลไทย ${novel.translationSource.name}`}
              accessibilityHint="เปิดเว็บไซต์ต้นทางในเบราว์เซอร์"
              hitSlop={10}
              onPress={onOpenTranslationSource}
              style={({ pressed }) => [styles.sourceLink, { opacity: pressed ? 0.6 : 1 }]}
            >
              <Text style={[styles.metaText, { color: themeColors.textMuted }]}>
                แหล่งแปลไทย:{' '}
                <Text style={[styles.sourceLinkText, { color: themeColors.primary }]}>
                  {novel.translationSource.name}
                </Text>
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.actionRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={primaryLabel}
          disabled={!canRead}
          onPress={onStartOrResume}
          style={({ pressed }) => [
            styles.primaryCta,
            {
              backgroundColor: canRead ? themeColors.primary : themeColors.surfaceSubtle,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          {canRead && <Play size={16} color="#ffffff" fill="#ffffff" />}
          <Text
            numberOfLines={1}
            style={[styles.primaryCtaText, { color: canRead ? '#ffffff' : themeColors.textMuted }]}
          >
            {primaryLabel}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="จัดการข้อมูลออฟไลน์"
          onPress={onOpenOfflineStorage}
          style={({ pressed }) => [
            styles.offlineBtn,
            {
              backgroundColor: themeColors.surfaceElevated,
              borderColor: themeColors.border,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <HardDrive size={16} color={themeColors.primary} />
          <Text style={[styles.offlineBtnText, { color: themeColors.text }]}>
            {downloadedCount}/{totalChapters}
          </Text>
        </Pressable>
      </View>

      {!!novel.synopsis && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={synopsisExpanded ? 'ย่อเรื่องย่อ' : 'อ่านเรื่องย่อเพิ่มเติม'}
          onPress={() => setSynopsisExpanded((prev) => !prev)}
          style={[
            styles.synopsisCard,
            { backgroundColor: themeColors.surfaceElevated, borderColor: themeColors.cardBorder },
          ]}
        >
          <Text
            style={[styles.synopsisBody, { color: themeColors.narrationText }]}
            numberOfLines={synopsisExpanded ? undefined : 3}
          >
            {novel.synopsis}
          </Text>
          {novel.synopsis.length > 110 && (
            <Text style={[styles.synopsisToggle, { color: themeColors.primary }]}>
              {synopsisExpanded ? 'ย่อลง' : 'อ่านเพิ่มเติม'}
            </Text>
          )}
        </Pressable>
      )}

      {!!novel.tags?.length && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.genreTags}
        >
          {novel.tags.map((tag, index) => (
            <View
              key={`${tag}-${index}`}
              style={[styles.genreTag, { backgroundColor: themeColors.primaryBg }]}
            >
              <Text style={[styles.genreTagText, { color: themeColors.primary }]}>{tag}</Text>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    gap: 14,
    marginBottom: 8,
  },
  novelInfoCard: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
  },
  coverImage: {
    width: 114,
    height: 166,
    borderRadius: 12,
    backgroundColor: '#ddd',
  },
  infoRight: {
    flex: 1,
    gap: 5,
    paddingTop: 2,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 23,
    marginBottom: 2,
  },
  metaText: {
    fontSize: 13,
    lineHeight: 18,
  },
  sourceLink: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  sourceLinkText: {
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryCta: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryCtaText: {
    fontSize: 14.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  offlineBtn: {
    minHeight: 48,
    minWidth: 84,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
  },
  offlineBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  synopsisCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
  synopsisBody: {
    fontSize: 13.5,
    lineHeight: 21,
  },
  synopsisToggle: {
    fontSize: 12.5,
    fontWeight: '700',
    alignSelf: 'flex-end',
  },
  genreTags: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 2,
  },
  genreTag: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  genreTagText: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
});
