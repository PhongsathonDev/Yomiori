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
          borderBottomColor: themeColors.border,
          backgroundColor: isCh0 ? themeColors.primaryBg : 'transparent',
        },
        isCh0 && styles.ch0Row,
      ]}
    >
      <TouchableOpacity style={styles.chapterTouch} activeOpacity={0.65} onPress={onPress}>
        <View
          style={[
            styles.chapterNumBadge,
            {
              backgroundColor: isCh0
                ? `${themeColors.primary}20`
                : isRead
                  ? themeColors.surfaceSubtle
                  : themeColors.primaryBg,
            },
          ]}
        >
          {isCh0 ? (
            <Sparkles size={14} color={themeColors.primary} />
          ) : (
            <Text
              style={[
                styles.chapterNumText,
                { color: isRead ? themeColors.textMuted : themeColors.primary },
              ]}
            >
              {chapter.chapterNumber}
            </Text>
          )}
        </View>
        <View style={styles.chapterTitles}>
          <Text
            style={[
              styles.chapterTitle,
              {
                color: isCh0
                  ? themeColors.primary
                  : isRead
                    ? themeColors.textMuted
                    : themeColors.text,
              },
              isCh0 && { fontWeight: '700' },
            ]}
            numberOfLines={2}
          >
            {chapterDisplayTitle(chapter.title) || `ตอนที่ ${chapter.chapterNumber}`}
          </Text>
          {(isRead || offlineStatus === 'text-only') && (
            <View style={styles.metaRow}>
              {isRead && (
                <View style={styles.readBadge}>
                  <Check size={12} color={themeColors.textMuted} />
                  <Text style={[styles.readBadgeText, { color: themeColors.textMuted }]}>อ่านแล้ว</Text>
                </View>
              )}
              {offlineStatus === 'text-only' && (
                <Text style={[styles.partialText, { color: themeColors.accent }]}>
                  ข้อความพร้อม รูปยังไม่ครบ
                </Text>
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.chapterActions}>
        {isDownloading ? (
          <ActivityIndicator size="small" color={themeColors.primary} />
        ) : !isDownloaded ? (
          <TouchableOpacity
            style={[styles.downloadIconBtn, { backgroundColor: themeColors.surfaceSubtle }]}
            disabled={disableActions}
            accessibilityLabel={
              offlineStatus === 'text-only' ? 'ดาวน์โหลดภาพที่ขาด' : 'ดาวน์โหลดตอน'
            }
            onPress={onDownload}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Download size={16} color={themeColors.primary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.doneMark}>
            <Check size={15} color={themeColors.primary} />
          </View>
        )}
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
    paddingHorizontal: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  ch0Row: {
    borderRadius: 12,
    paddingHorizontal: 10,
    marginBottom: 6,
    borderBottomWidth: 0,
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
    borderRadius: 10,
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
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 3,
  },
  readBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  readBadgeText: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  partialText: {
    fontSize: 11.5,
    fontWeight: '500',
    lineHeight: 16,
  },
  chapterActions: {
    minWidth: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadIconBtn: {
    minWidth: 40,
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  doneMark: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
