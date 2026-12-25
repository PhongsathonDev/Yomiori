import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ActivityIndicator } from 'react-native';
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
    <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onClose}>
      <TouchableOpacity
        style={[
          styles.modalContent,
          { backgroundColor: themeColors.card, borderColor: themeColors.cardBorder },
        ]}
        activeOpacity={1}
      >
        <View style={styles.modalHeader}>
          <View style={styles.modalHeaderLeft}>
            <HardDrive size={18} color={themeColors.primary} />
            <Text style={[styles.modalTitle, { color: themeColors.text }]}>จัดการข้อมูลออฟไลน์</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.modalCloseBtn}>
            <X size={18} color={themeColors.textMuted} />
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.modalInfoBox,
            { backgroundColor: themeColors.background, borderColor: themeColors.border },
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
              backgroundColor: remainingCount === 0 ? themeColors.border : themeColors.primary,
              opacity: remainingCount === 0 || isBusy ? 0.6 : 1,
            },
          ]}
          onPress={() => onDownloadAll(false)}
          disabled={remainingCount === 0 || isBusy}
        >
          {isDownloadingAll ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : remainingCount === 0 ? (
            <Check size={18} color="#ffffff" />
          ) : (
            <Download size={18} color="#ffffff" />
          )}
          <Text style={styles.modalActionBtnText}>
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
            styles.modalActionBtn,
            {
              backgroundColor: themeColors.primary,
              opacity: downloadedCount === 0 || isBusy ? 0.6 : 1,
            },
          ]}
          disabled={downloadedCount === 0 || isBusy}
          onPress={() => onDownloadAll(true)}
        >
          <Download size={18} color="#ffffff" />
          <Text style={styles.modalActionBtnText}>อัปเดตตอนที่มีในเครื่อง</Text>
        </TouchableOpacity>
        <Text style={{ color: themeColors.textMuted, marginBottom: 16 }}>
          ดึงข้อความฉบับล่าสุดและภาพที่ขาด หากอัปเดตไม่สำเร็จจะเก็บตอนเดิมไว้ ตำแหน่งอ่านยังอยู่
        </Text>

        <TouchableOpacity
          accessibilityLabel="ลบไฟล์ออฟไลน์ทั้งหมดของเรื่องนี้"
          style={[
            styles.modalDestructiveBtn,
            {
              borderColor: '#ef444433',
              backgroundColor: '#ef444410',
              opacity: totalBytes === 0 || isBusy ? 0.4 : 1,
            },
          ]}
          onPress={onClearAll}
          disabled={totalBytes === 0 || isBusy}
        >
          <Trash2 size={16} color="#ef4444" />
          <Text style={styles.modalDestructiveText}>ลบไฟล์ออฟไลน์ทั้งหมดของเรื่องนี้</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </TouchableOpacity>
  </Modal>
);

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 16,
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
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
    marginBottom: 18,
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
    fontSize: 13,
    fontWeight: '600',
  },
  modalActionBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  modalActionBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalDestructiveBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  modalDestructiveText: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '600',
  },
});
