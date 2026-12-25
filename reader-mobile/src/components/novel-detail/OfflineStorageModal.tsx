import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, Download, HardDrive, Trash2, X } from 'lucide-react-native';
import { ThemeColors } from '../../theme/colors';

function formatFileSize(bytes: number) {
  if (bytes === 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface OfflineStorageModalProps {
  visible: boolean;
  themeColors: ThemeColors;
  downloadedCount: number;
  totalChapters: number;
  remainingCount: number;
  totalBytes: number;
  isBusy: boolean;
  isDownloadingAll: boolean;
  downloadingId?: string;
  onClose: () => void;
  onDownloadAll: (refreshText?: boolean) => void;
  onClearAll: () => void;
}

export const OfflineStorageModal: React.FC<OfflineStorageModalProps> = ({
  visible,
  themeColors,
  downloadedCount,
  totalChapters,
  remainingCount,
  totalBytes,
  isBusy,
  isDownloadingAll,
  downloadingId,
  onClose,
  onDownloadAll,
  onClearAll,
}) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <View style={styles.modalOverlay}>
      <TouchableOpacity
        style={[StyleSheet.absoluteFill, { backgroundColor: themeColors.overlay }]}
        activeOpacity={1}
        onPress={onClose}
      />
      <SafeAreaView
        edges={['bottom']}
        accessibilityViewIsModal
        style={[
          styles.modalContent,
          { backgroundColor: themeColors.surfaceSheet, borderColor: themeColors.border },
        ]}
      >
        <View style={[styles.sheetHandle, { backgroundColor: themeColors.sheetHandle }]} />
        <View style={styles.modalHeader}>
          <View style={styles.modalHeaderLeft}>
            <HardDrive size={18} color={themeColors.primary} />
            <Text style={[styles.modalTitle, { color: themeColors.text }]}>จัดการข้อมูลออฟไลน์</Text>
          </View>
          <TouchableOpacity onPress={onClose} accessibilityLabel="ปิด" style={styles.modalCloseBtn}>
            <X size={18} color={themeColors.textMuted} />
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.modalInfoBox,
            { backgroundColor: themeColors.surfaceSubtle, borderColor: themeColors.border },
          ]}
        >
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: themeColors.textMuted }]}>ตอนที่มีเนื้อหาอ่านได้:</Text>
            <Text style={[styles.infoValue, { color: themeColors.text }]}>
              {downloadedCount} / {totalChapters} ตอน
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: themeColors.textMuted }]}>พื้นที่ไฟล์ที่ลบคืนได้:</Text>
            <Text style={[styles.infoValue, { color: themeColors.text }]}>
              {formatFileSize(totalBytes)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          accessibilityLabel="ดาวน์โหลดตอนที่ยังไม่ครบทั้งหมด"
          style={[
            styles.modalActionBtn,
            {
              backgroundColor: remainingCount === 0 ? themeColors.surfaceSubtle : themeColors.primary,
              opacity: remainingCount === 0 || isBusy ? 0.6 : 1,
            },
          ]}
          onPress={() => onDownloadAll(false)}
          disabled={remainingCount === 0 || isBusy}
        >
          {isDownloadingAll ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : remainingCount === 0 ? (
            <Check size={18} color={themeColors.textMuted} />
          ) : (
            <Download size={18} color="#ffffff" />
          )}
          <Text
            style={[
              styles.modalActionBtnText,
              remainingCount === 0 && { color: themeColors.textMuted },
            ]}
          >
            {remainingCount === 0
              ? 'ทุกตอนพร้อมอ่านออฟไลน์แล้ว'
              : isDownloadingAll
                ? `กำลังดาวน์โหลด... (${downloadingId})`
                : `ดาวน์โหลดทุกตอนที่เหลือ (${remainingCount} ตอน)`}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityLabel="อัปเดตตอนที่มีในเครื่อง"
          style={[
            styles.modalSecondaryBtn,
            {
              backgroundColor: themeColors.primaryBg,
              borderColor: themeColors.primary,
              opacity: downloadedCount === 0 || isBusy ? 0.5 : 1,
            },
          ]}
          disabled={downloadedCount === 0 || isBusy}
          onPress={() => onDownloadAll(true)}
        >
          <Download size={17} color={themeColors.primary} />
          <Text style={[styles.modalSecondaryBtnText, { color: themeColors.primary }]}>
            อัปเดตตอนที่มีในเครื่อง
          </Text>
        </TouchableOpacity>
        <Text style={[styles.helperText, { color: themeColors.textMuted }]}>
          ดึงข้อความฉบับล่าสุดและภาพที่ขาด หากอัปเดตไม่สำเร็จจะเก็บตอนเดิมไว้ ตำแหน่งอ่านยังอยู่
        </Text>

        <TouchableOpacity
          accessibilityLabel="ลบไฟล์ออฟไลน์ทั้งหมดของเรื่องนี้"
          style={[
            styles.modalDestructiveBtn,
            {
              borderColor: '#ef444433',
              backgroundColor: '#ef444412',
              opacity: totalBytes === 0 || isBusy ? 0.4 : 1,
            },
          ]}
          onPress={onClearAll}
          disabled={totalBytes === 0 || isBusy}
        >
          <Trash2 size={16} color="#ef4444" />
          <Text style={styles.modalDestructiveText}>ลบไฟล์ออฟไลน์ทั้งหมดของเรื่องนี้</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  </Modal>
);

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  modalCloseBtn: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  modalInfoBox: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 13,
  },
  infoValue: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  modalActionBtn: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  modalActionBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  modalSecondaryBtn: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  modalSecondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  helperText: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 16,
  },
  modalDestructiveBtn: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  modalDestructiveText: {
    color: '#ef4444',
    fontSize: 13.5,
    fontWeight: '600',
  },
});
