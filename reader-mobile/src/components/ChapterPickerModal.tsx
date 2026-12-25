import React, { memo, useCallback, useEffect, useRef, useMemo } from 'react';
import { Modal, View, Text, Pressable, FlatList, StyleSheet, ActivityIndicator, ListRenderItemInfo } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, Check } from 'lucide-react-native';
import { ChapterListItem } from '../types';
import { chapterDisplayTitle } from '../utils/chapterTitle';
import { ThemeColors } from '../theme/colors';

interface Props {
  visible: boolean;
  chapters: ChapterListItem[];
  currentChapterId: string;
  readChapterIds?: readonly string[];
  colors: ThemeColors;
  status: 'loading' | 'ready' | 'error';
  onSelect: (index: number) => void;
  onClose: () => void;
  onRetry: () => void;
}

const MAX_AUTO_SCROLL_ATTEMPTS = 20;

const keyExtractor = (chapter: ChapterListItem) => chapter.id;

export const ChapterPickerModal = memo(function ChapterPickerModal({
  visible,
  chapters,
  currentChapterId,
  readChapterIds,
  colors,
  status,
  onSelect,
  onClose,
  onRetry,
}: Props) {
  const insets = useSafeAreaInsets();
  const readIds = useMemo(() => new Set(readChapterIds), [readChapterIds]);
  const listState = useMemo(() => ({ currentChapterId, readChapterIds }), [currentChapterId, readChapterIds]);
  const listRef = useRef<FlatList<ChapterListItem>>(null);
  const pendingIndex = useRef<number | null>(null);
  const viewportHeight = useRef(0);
  const attempts = useRef(0);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentIndex = chapters.findIndex(chapter => chapter.id === currentChapterId);

  const cancelAutoScroll = useCallback(() => {
    pendingIndex.current = null;
    if (retryTimer.current !== null) {
      clearTimeout(retryTimer.current);
      retryTimer.current = null;
    }
  }, []);

  const scrollToCurrent = useCallback(() => {
    if (pendingIndex.current === null || !listRef.current || viewportHeight.current <= 0) return;
    if (retryTimer.current !== null) {
      clearTimeout(retryTimer.current);
      retryTimer.current = null;
    }
    const index = pendingIndex.current;
    pendingIndex.current = null;
    attempts.current++;
    listRef.current.scrollToIndex({ index, animated: false, viewPosition: 0.5 });
  }, []);

  const startAutoScroll = useCallback(() => {
    cancelAutoScroll();
    attempts.current = 0;
    if (visible && status === 'ready' && currentIndex >= 0) {
      pendingIndex.current = currentIndex;
      scrollToCurrent();
    }
  }, [cancelAutoScroll, currentIndex, scrollToCurrent, status, visible]);

  useEffect(() => {
    startAutoScroll();
    return cancelAutoScroll;
  }, [startAutoScroll, cancelAutoScroll]);

  const onScrollToIndexFailed = useCallback((info: { index: number; averageItemLength: number }) => {
    if (!visible || status !== 'ready' || info.index !== currentIndex || attempts.current >= MAX_AUTO_SCROLL_ATTEMPTS) return;
    pendingIndex.current = info.index;
    listRef.current?.scrollToOffset({
      offset: Math.max(0, info.averageItemLength * info.index - viewportHeight.current / 2),
      animated: false,
    });
    retryTimer.current = setTimeout(scrollToCurrent, 100);
  }, [currentIndex, scrollToCurrent, status, visible]);

  const renderItem = useCallback(({ item, index }: ListRenderItemInfo<ChapterListItem>) => {
    const selected = item.id === currentChapterId;
    const read = readIds.has(item.id);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`เลือกตอน ${chapterDisplayTitle(item.title)}`}
        accessibilityHint={selected && read ? 'กำลังอ่าน · อ่านแล้ว' : read ? 'อ่านแล้ว' : selected ? 'กำลังอ่าน' : undefined}
        accessibilityState={{ selected }}
        onPress={() => onSelect(index)}
        style={[
          styles.row,
          {
            backgroundColor: selected ? colors.primaryBg : 'transparent',
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.number, { color: selected ? colors.primary : colors.textMuted }]}>{item.chapterNumber}</Text>
        <View style={styles.titleGroup}>
          <Text style={[styles.chapterTitle, { color: selected ? colors.primary : read ? colors.textMuted : colors.text }, selected && styles.selectedTitle]}>
            {chapterDisplayTitle(item.title)}
          </Text>
          {(selected || read) && (
            <View style={styles.badgeRow}>
              {selected && <Text style={[styles.current, { color: colors.primary }]}>กำลังอ่าน</Text>}
              {read && <Text style={[styles.current, { color: colors.textMuted }]}>อ่านแล้ว</Text>}
            </View>
          )}
        </View>
        {(selected || read) && <Check size={17} color={selected ? colors.primary : colors.textMuted} />}
      </Pressable>
    );
  }, [colors, currentChapterId, readIds, onSelect]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} onShow={startAutoScroll}>
      <View style={[styles.overlay, { backgroundColor: colors.overlay, paddingTop: Math.max(48, insets.top + 24) }]}>
        <Pressable testID="chapter-picker-backdrop" accessibilityRole="button" accessibilityLabel="ปิดสารบัญจากพื้นหลัง" onPress={onClose} style={StyleSheet.absoluteFill} />
        <View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surfaceSheet,
              borderColor: colors.border,
              paddingBottom: Math.max(12, insets.bottom),
            },
          ]}
        >
          <View style={[styles.sheetHandle, { backgroundColor: colors.sheetHandle }]} />
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>เลือกตอน</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="ปิดสารบัญ" onPress={onClose} style={styles.close}>
              <X size={20} color={colors.textMuted} />
            </Pressable>
          </View>
          {status === 'loading' ? (
            <View style={styles.state}>
              <ActivityIndicator color={colors.primary} />
              <Text style={{ color: colors.textMuted }}>กำลังโหลดรายชื่อตอน...</Text>
            </View>
          ) : status === 'error' || chapters.length === 0 ? (
            <View style={styles.state}>
              <Text style={{ color: colors.textMuted }}>{status === 'error' ? 'โหลดรายชื่อตอนไม่ได้' : 'ยังไม่มีรายชื่อตอน'}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="ลองโหลดสารบัญอีกครั้ง" onPress={onRetry} style={styles.retry}>
                <Text style={{ color: colors.primary }}>ลองอีกครั้ง</Text>
              </Pressable>
            </View>
          ) : (
            <FlatList
              ref={listRef}
              testID="chapter-picker-list"
              data={chapters}
              keyExtractor={keyExtractor}
              renderItem={renderItem}
              onLayout={event => { viewportHeight.current = event.nativeEvent.layout.height; scrollToCurrent(); }}
              onScrollToIndexFailed={onScrollToIndexFailed}
              onScrollBeginDrag={cancelAutoScroll}
              extraData={listState}
              initialNumToRender={12}
              contentContainerStyle={styles.list}
            />
          )}
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    height: '78%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingTop: 10,
    overflow: 'hidden',
  },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 6 },
  header: { flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 8, paddingBottom: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  heading: { flex: 1, fontSize: 17, fontWeight: '700' },
  close: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  list: { paddingBottom: 12 },
  row: { minHeight: 58, paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', gap: 12 },
  number: { fontSize: 13, fontWeight: '700', minWidth: 28, textAlign: 'center' },
  titleGroup: { flex: 1, minWidth: 0 },
  chapterTitle: { fontSize: 14, lineHeight: 20 },
  selectedTitle: { fontWeight: '700' },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 },
  current: { fontSize: 11.5, fontWeight: '600' },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 20 },
  retry: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 },
});
