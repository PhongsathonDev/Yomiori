import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { HardDrive } from 'lucide-react-native';
import { Novel } from '../../types';
import { ThemeColors } from '../../theme/colors';
import { BookCover } from '../BookCover';

interface NovelDetailHeroProps {
  novel: Novel;
  themeColors: ThemeColors;
  downloadedCount: number;
  totalChapters: number;
  onOpenTranslationSource: () => void;
}

export const NovelDetailHero: React.FC<NovelDetailHeroProps> = ({
  novel,
  themeColors,
  downloadedCount,
  totalChapters,
  onOpenTranslationSource,
}) => (
  <>
    <View style={styles.novelInfoCard}>
      <BookCover uri={novel.coverUrl} style={styles.coverImage} />

      <View style={styles.infoRight}>
        <Text style={[styles.title, { color: themeColors.text }]}>{novel.title}</Text>
        <Text style={[styles.metaText, { color: themeColors.textMuted }]}>
          ผู้แต่ง: {novel.author}
        </Text>
        <Text style={[styles.metaText, { color: themeColors.textMuted }]}>
          ผู้แปล: {novel.translator || 'ไม่ระบุ'}
        </Text>
        {novel.translationSource ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`เปิดแหล่งแปลไทย ${novel.translationSource.name}`}
            accessibilityHint="เปิดเว็บไซต์ต้นทางในเบราว์เซอร์"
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

        <View
          style={[
            styles.offlineStatusBar,
            { backgroundColor: themeColors.card, borderColor: themeColors.border },
          ]}
        >
          <HardDrive size={13} color={themeColors.textMuted} />
          <Text style={[styles.offlineStatsText, { color: themeColors.textMuted }]}>
            เนื้อหาออฟไลน์: {downloadedCount}/{totalChapters} ตอน
          </Text>
        </View>
      </View>
    </View>

    {!!novel.tags?.length && (
      <View style={styles.genreSection}>
        <Text style={[styles.synopsisTitle, { color: themeColors.text }]}>แนวเรื่อง</Text>
        <View style={styles.genreTags}>
          {novel.tags.map((tag, index) => (
            <View
              key={`${tag}-${index}`}
              style={[styles.genreTag, { backgroundColor: themeColors.primaryBg }]}
            >
              <Text style={[styles.genreTagText, { color: themeColors.primary }]}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
    )}

    <View
      style={[
        styles.synopsisCard,
        { backgroundColor: themeColors.card, borderColor: themeColors.cardBorder },
      ]}
    >
      <Text style={[styles.synopsisTitle, { color: themeColors.text }]}>เรื่องย่อ</Text>
      <Text style={[styles.synopsisBody, { color: themeColors.narrationText }]}>
        {novel.synopsis}
      </Text>
    </View>
  </>
);

const styles = StyleSheet.create({
  novelInfoCard: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  coverImage: {
    width: 100,
    height: 145,
    borderRadius: 10,
    backgroundColor: '#ddd',
  },
  infoRight: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 22,
    marginBottom: 6,
  },
  metaText: {
    fontSize: 13,
    marginBottom: 3,
  },
  sourceLink: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  sourceLinkText: {
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  offlineStatusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 8,
    alignSelf: 'flex-start',
    gap: 6,
  },
  offlineStatsText: {
    fontSize: 11,
    fontWeight: '500',
  },
  genreSection: { marginBottom: 16 },
  genreTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  genreTag: { maxWidth: '100%', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  genreTagText: { fontSize: 12, lineHeight: 18 },
  synopsisCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  synopsisTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 6,
  },
  synopsisBody: {
    fontSize: 13,
    lineHeight: 20,
  },
});
