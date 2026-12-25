import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Check, Download, Sparkles } from 'lucide-react-native';
import { ChapterListItem, ChapterOfflineStatus } from '../../types';
import { ThemeColors } from '../../theme/colors';
import { chapterDisplayTitle } from '../../utils/chapterTitle';

interface ChapterRowProps {
  chapter: ChapterListItem;
  offlineStatus: ChapterOfflineStatus;
  isDownloading: boolean;
  isRead: boolean;
  disableActions: boolean;
  themeColors: ThemeColors;
  onPress: () => void;
  onDownload: () => void;
}

export const ChapterRow: React.FC<ChapterRowProps> = ({
  chapter,
  offlineStatus,
  isDownloading,
  isRead,
  disableActions,
  themeColors,
  onPress,
  onDownload,
}) => {
  const isDownloaded = offlineStatus === 'complete';
  const isCh0 = chapter.chapterNumber === 0;

  return (
    <View
      style={[
        styles.chapterItem,
        {
          backgroundColor: themeColors.card,
          borderColor: isCh0 ? themeColors.primary : themeColors.cardBorder,
        },
      ]}
    >
      <TouchableOpacity style={styles.chapterTouch} activeOpacity={0.7} onPress={onPress}>
        <View
          style={[
            styles.chapterNumBadge,
            { backgroundColor: isCh0 ? `${themeColors.primary}20` : themeColors.primaryBg },
          ]}
        >
          {isCh0 ? (
            <Sparkles size={14} color={themeColors.primary} />
          ) : (
            <Text style={[styles.chapterNumText, { color: themeColors.primary }]}>
              {chapter.chapterNumber}
            </Text>
          )}
        </View>
        <View style={styles.chapterTitles}>
          <Text
            style={[
              styles.chapterTitle,
              { color: isCh0 ? themeColors.primary : themeColors.text },
              isCh0 && { fontWeight: '700' },
            ]}
            numberOfLines={2}
          >
            {chapterDisplayTitle(chapter.title) || `ตอนที่ ${chapter.chapterNumber}`}
          </Text>
          {isRead && (
            <View style={styles.readBadge}>
              <Check size={13} color={themeColors.primary} />
              <Text style={[styles.readBadgeText, { color: themeColors.primary }]}>อ่านแล้ว</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      {offlineStatus === 'text-only' && (
        <Text style={{ color: themeColors.textMuted, fontSize: 11, maxWidth: 80 }}>
          ข้อความพร้อม รูปยังไม่ครบ
        </Text>
      )}

      <View style={styles.chapterActions}>
        {isDownloading ? (
          <ActivityIndicator size="small" color={themeColors.primary} />
        ) : !isDownloaded ? (
          <TouchableOpacity
            style={[styles.downloadIconBtn, { backgroundColor: themeColors.primaryBg }]}
            disabled={disableActions}
            accessibilityLabel={
              offlineStatus === 'text-only' ? 'ดาวน์โหลดภาพที่ขาด' : 'ดาวน์โหลดตอน'
            }
            onPress={onDownload}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Download size={16} color={themeColors.primary} />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  chapterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  chapterTouch: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  chapterNumBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chapterNumText: {
    fontSize: 13,
    fontWeight: '700',
  },
  chapterTitles: {
    flex: 1,
    paddingRight: 8,
  },
  chapterTitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
  readBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  readBadgeText: { fontSize: 12, lineHeight: 18 },
  chapterActions: {
    minWidth: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadIconBtn: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
    borderRadius: 8,
  },
});
