import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { X, Minus, Plus, Check, Sun, Moon, Coffee } from 'lucide-react-native';
import { ReaderTheme, ReaderFont, ReaderLineHeight } from '../types';
import { themes } from '../theme/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReaderFonts } from './ReaderFontProvider';

export type FontOption = ReaderFont;
export type LineHeightOption = ReaderLineHeight;

export const FONT_MAP: Record<FontOption, { regular: string | undefined; bold: string | undefined; label: string; desc: string }> = {
  Sarabun: {
    regular: 'Sarabun_400Regular',
    bold: 'Sarabun_700Bold',
    label: 'สารบรรณ',
    desc: 'วรรณกรรม อ่านสบายตา',
  },
  Kanit: {
    regular: 'Kanit_400Regular',
    bold: 'Kanit_600SemiBold',
    label: 'คณิต',
    desc: 'ไร้หัว คมชัด โมเดิร์น',
  },
  Prompt: {
    regular: 'Prompt_400Regular',
    bold: 'Prompt_600SemiBold',
    label: 'พร้อม',
    desc: 'เรขาคณิต เรียบหรู',
  },
  System: {
    regular: undefined,
    bold: undefined,
    label: 'ระบบเครื่อง',
    desc: 'ฟอนต์เริ่มต้นอุปกรณ์',
  },
};

interface Props {
  visible: boolean;
  theme: ReaderTheme;
  fontSize: number;
  fontFamily: FontOption;
  lineHeightRatio: LineHeightOption;
  onChangeFontSize: (delta: number) => void;
  onChangeFontFamily: (family: FontOption) => void;
  onChangeLineHeight: (ratio: LineHeightOption) => void;
  onChangeTheme?: (theme: ReaderTheme) => void;
  onClose: () => void;
}

export const TypographyModal: React.FC<Props> = ({
  visible,
  theme,
  fontSize,
  fontFamily,
  lineHeightRatio,
  onChangeFontSize,
  onChangeFontFamily,
  onChangeLineHeight,
  onChangeTheme,
  onClose,
}) => {
  const themeColors = themes[theme];
  const fonts = useReaderFonts();
  const activeFontMeta = FONT_MAP[fonts === 'ready' ? fontFamily : 'System'];
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity
        style={[styles.overlay, { backgroundColor: themeColors.overlay }]}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          style={[
            styles.sheet,
            {
              backgroundColor: themeColors.surfaceSheet,
              borderColor: themeColors.border,
              paddingBottom: Math.max(24, insets.bottom + 12),
            },
          ]}
          activeOpacity={1}
        >
          <View style={[styles.sheetHandle, { backgroundColor: themeColors.sheetHandle }]} />
          <View style={styles.header}>
            <Text style={[styles.title, { color: themeColors.text }]}>ตั้งค่าการอ่าน</Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="ปิดการตั้งค่าตัวอักษร"
              onPress={onClose}
              style={styles.closeBtn}
            >
              <X size={18} color={themeColors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {fonts === 'error' && (
              <Text style={[styles.errorHint, { color: themeColors.textMuted }]}>
                โหลดแบบอักษรไม่ได้ กำลังใช้แบบอักษรระบบ
              </Text>
            )}

            {/* Compact Live Preview */}
            <View
              style={[
                styles.previewBox,
                {
                  backgroundColor: themeColors.background,
                  borderColor: themeColors.border,
                },
              ]}
            >
              <Text
                style={{
                  color: themeColors.text,
                  fontSize,
                  fontFamily: activeFontMeta.regular,
                  lineHeight: fontSize * lineHeightRatio,
                  textAlign: 'left',
                }}
                numberOfLines={2}
              >
                {'\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0'}นี่คือตัวอย่างการแสดงผลสำหรับอ่านนิยาย &ldquo;โยมิโอริ&rdquo;
              </Text>
            </View>

            {/* Theme */}
            {onChangeTheme && (
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: themeColors.textMuted }]}>ธีมสี</Text>
                <View style={styles.themeOptions}>
                  {(
                    [
                      { id: 'light', label: 'สว่าง', Icon: Sun },
                      { id: 'sepia', label: 'โทนอุ่น', Icon: Coffee },
                      { id: 'dark', label: 'มืด', Icon: Moon },
                    ] as const
                  ).map(({ id, label, Icon }) => (
                    <TouchableOpacity
                      key={id}
                      accessibilityRole="radio"
                      accessibilityLabel={`ธีม${label}`}
                      accessibilityState={{ selected: theme === id }}
                      onPress={() => onChangeTheme(id)}
                      style={[
                        styles.themeOption,
                        {
                          backgroundColor: themes[id].background,
                          borderColor: theme === id ? themeColors.primary : themeColors.border,
                          borderWidth: theme === id ? 2 : 1,
                        },
                      ]}
                    >
                      <Icon size={17} color={themes[id].text} />
                      <Text style={[styles.themeLabel, { color: themes[id].text }]}>{label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Font Size */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: themeColors.textMuted }]}>ขนาดตัวอักษร</Text>
              <View
                style={[
                  styles.fontSizeControlRow,
                  { backgroundColor: themeColors.surfaceSubtle, borderColor: themeColors.border },
                ]}
              >
                <TouchableOpacity
                  style={[styles.sizeBtn, { backgroundColor: themeColors.primaryBg }]}
                  onPress={() => onChangeFontSize(-1)}
                  accessibilityLabel="ลดขนาดตัวอักษร"
                  disabled={fontSize <= 14}
                  accessibilityState={{ disabled: fontSize <= 14 }}
                >
                  <Minus size={16} color={themeColors.primary} />
                </TouchableOpacity>

                <Text style={[styles.sizeNumber, { color: themeColors.text }]}>{fontSize} pt</Text>

                <TouchableOpacity
                  style={[styles.sizeBtn, { backgroundColor: themeColors.primaryBg }]}
                  onPress={() => onChangeFontSize(1)}
                  accessibilityLabel="เพิ่มขนาดตัวอักษร"
                  disabled={fontSize >= 26}
                  accessibilityState={{ disabled: fontSize >= 26 }}
                >
                  <Plus size={16} color={themeColors.primary} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Font Family (2x2 Grid so Line Height fits above the fold!) */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: themeColors.textMuted }]}>แบบอักษร</Text>
              <View style={styles.fontGrid}>
                {(['Sarabun', 'Kanit', 'Prompt', 'System'] as FontOption[]).map((f) => {
                  const meta = FONT_MAP[f];
                  const isSelected = fontFamily === f;

                  return (
                    <TouchableOpacity
                      key={f}
                      style={[
                        styles.fontItem,
                        {
                          backgroundColor: isSelected ? themeColors.primaryBg : themeColors.surfaceSubtle,
                          borderColor: isSelected ? themeColors.primary : themeColors.border,
                          borderWidth: isSelected ? 1.5 : 1,
                        },
                      ]}
                      onPress={() => onChangeFontFamily(f)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      activeOpacity={0.7}
                    >
                      <View style={styles.fontItemTop}>
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.fontItemName,
                            {
                              color: isSelected ? themeColors.primary : themeColors.text,
                              fontFamily: fonts === 'ready' ? meta.regular : undefined,
                            },
                          ]}
                        >
                          {meta.label}
                        </Text>
                        {isSelected && <Check size={14} color={themeColors.primary} />}
                      </View>
                      <Text numberOfLines={1} style={[styles.fontItemDesc, { color: themeColors.textMuted }]}>
                        {meta.desc}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Line Height */}
            <View style={styles.sectionLast}>
              <Text style={[styles.sectionLabel, { color: themeColors.textMuted }]}>ระยะห่างบรรทัด</Text>
              <View style={styles.lineHeightPillsRow}>
                {[
                  { label: 'กระชับ', val: 1.55 as LineHeightOption },
                  { label: 'มาตรฐาน', val: 1.85 as LineHeightOption },
                  { label: 'โปร่งสบาย', val: 2.15 as LineHeightOption },
                ].map((item) => {
                  const isSelected = lineHeightRatio === item.val;
                  return (
                    <TouchableOpacity
                      key={item.label}
                      style={[
                        styles.pillBtn,
                        {
                          backgroundColor: isSelected ? themeColors.primary : themeColors.surfaceSubtle,
                          borderColor: isSelected ? themeColors.primary : themeColors.border,
                        },
                      ]}
                      onPress={() => onChangeLineHeight(item.val)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text
                        style={[
                          styles.pillBtnText,
                          { color: isSelected ? '#ffffff' : themeColors.text },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '85%',
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingTop: 10,
    paddingHorizontal: 20,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 8,
  },
  scrollContent: {
    paddingBottom: 8,
  },
  errorHint: {
    fontSize: 12,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    flex: 1,
    minWidth: 0,
    fontSize: 17,
    fontWeight: '700',
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewBox: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
    minHeight: 48,
    justifyContent: 'center',
  },
  section: {
    marginBottom: 14,
  },
  sectionLast: {
    marginBottom: 4,
  },
  themeOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  themeOption: {
    flex: 1,
    minHeight: 46,
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 7,
  },
  fontSizeControlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  sizeBtn: {
    width: 44,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sizeNumber: {
    fontSize: 16,
    fontWeight: '700',
  },
  fontGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  fontItem: {
    width: '48.5%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 2,
  },
  fontItemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  fontItemName: {
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
  },
  fontItemDesc: {
    fontSize: 11,
  },
  lineHeightPillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pillBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
