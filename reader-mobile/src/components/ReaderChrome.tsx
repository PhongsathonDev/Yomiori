import React, { memo } from 'react';
import { View, Text, Pressable, StyleSheet, LayoutChangeEvent } from 'react-native';
import { ArrowLeft, List, Type, Eye, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { ThemeColors } from '../theme/colors';
import { chapterDisplayTitle } from '../utils/chapterTitle';

interface HeaderProps {
  visible: boolean;
  colors: ThemeColors;
  novelTitle: string;
  chapterTitle: string;
  topInset: number;
  progress: number;
  onBack: () => void;
  fontFamily?: string;
  onLayout: (event: LayoutChangeEvent) => void;
}

export const ReaderHeader = memo(function ReaderHeader({
  visible,
  colors,
  novelTitle,
  chapterTitle,
  topInset,
  progress,
  onBack,
  fontFamily,
  onLayout,
}: HeaderProps) {
  const displayChapter = chapterDisplayTitle(chapterTitle);
  return (
    <View
      testID="reader-header"
      onLayout={onLayout}
      pointerEvents={visible ? 'auto' : 'none'}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
      style={[
        styles.header,
        {
          top: topInset,
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
          opacity: visible ? 1 : 0,
        },
      ]}
    >
      <View style={styles.headerInner}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="กลับ"
          hitSlop={8}
          onPress={onBack}
          style={styles.backButton}
        >
          <ArrowLeft size={22} color={colors.text} />
        </Pressable>
        <View style={styles.titles}>
          <Text
            accessibilityLabel={`${novelTitle}, ${chapterTitle}`}
            numberOfLines={1}
            style={[styles.chapterTitle, { color: colors.text, fontFamily }]}
          >
            {displayChapter}
          </Text>
          <Text numberOfLines={1} style={[styles.novelSubtitle, { color: colors.textMuted }]}>
            {novelTitle}
          </Text>
        </View>
        <View style={[styles.percentPill, { backgroundColor: colors.primaryBg }]}>
          <Text style={[styles.percent, { color: colors.primary }]}>{progress}%</Text>
        </View>
      </View>
    </View>
  );
});

interface DockProps {
  visible: boolean;
  enabled: boolean;
  colors: ThemeColors;
  fontFamily: string;
  fontSize: number;
  bottomInset: number;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onContents: () => void;
  onSettings: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
}

export const ReaderDock = memo(function ReaderDock({
  visible,
  enabled,
  colors,
  fontFamily,
  fontSize,
  bottomInset,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onContents,
  onSettings,
  onLayout,
}: DockProps) {
  return (
    <View
      testID="reader-dock"
      onLayout={onLayout}
      pointerEvents={visible ? 'box-none' : 'none'}
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
      style={[
        styles.dock,
        { paddingBottom: Math.max(20, bottomInset + 10), opacity: visible ? 1 : 0 },
      ]}
    >
      <View
        style={[
          styles.pill,
          { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="ตอนก่อนหน้า"
          disabled={!enabled || !hasPrev}
          onPress={onPrev}
          hitSlop={6}
          style={[styles.dockIconBtn, { opacity: enabled && hasPrev ? 1 : 0.3 }]}
        >
          <ChevronLeft size={21} color={colors.text} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="เปิดสารบัญ"
          disabled={!enabled}
          onPress={onContents}
          hitSlop={6}
          style={[styles.dockActionBtn, { opacity: enabled ? 1 : 0.4 }]}
        >
          <List size={18} color={colors.text} />
          <Text style={[styles.dockActionLabel, { color: colors.text }]}>สารบัญ</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="ตั้งค่าการอ่าน"
          disabled={!enabled}
          onPress={onSettings}
          hitSlop={6}
          style={[
            styles.fontChip,
            { backgroundColor: colors.primaryBg, opacity: enabled ? 1 : 0.4 },
          ]}
        >
          <Type size={15} color={colors.primary} />
          <Text numberOfLines={1} style={[styles.fontLabel, { color: colors.primary }]}>
            {fontFamily === 'System' ? 'ระบบ' : fontFamily} · {fontSize}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="ตอนถัดไป"
          disabled={!enabled || !hasNext}
          onPress={onNext}
          hitSlop={6}
          style={[styles.dockIconBtn, { opacity: enabled && hasNext ? 1 : 0.3 }]}
        >
          <ChevronRight size={21} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );
});

export function ReaderReveal({
  colors,
  bottomInset,
  onPress,
}: {
  colors: ThemeColors;
  bottomInset: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="แสดงเครื่องมืออ่าน"
      onPress={onPress}
      style={[
        styles.reveal,
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.border,
          bottom: Math.max(12, bottomInset + 6),
        },
      ]}
    >
      <Eye size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerInner: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backButton: {
    minWidth: 40,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titles: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },
  chapterTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  novelSubtitle: {
    fontSize: 11.5,
    lineHeight: 15,
    marginTop: 1,
  },
  percentPill: {
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  percent: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  dock: {
    position: 'absolute',
    bottom: 0,
    left: '4%',
    right: '4%',
    zIndex: 10,
  },
  pill: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 28,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
  dockIconBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dockActionBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: 18,
  },
  dockActionLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  fontChip: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexShrink: 1,
  },
  fontLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  reveal: {
    position: 'absolute',
    right: 14,
    minHeight: 46,
    minWidth: 46,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 23,
  },
});
