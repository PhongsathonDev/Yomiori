import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { X } from 'lucide-react-native';
import { OfflineImage } from './OfflineImage';

interface ImageLightboxModalProps {
  visible: boolean;
  imageUrl: string | null;
  title?: string;
  caption?: string;
  novelId?: string;
  onClose: () => void;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  visible,
  imageUrl,
  title,
  caption,
  novelId,
  onClose,
}) => {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [showOverlay, setShowOverlay] = useState(true);

  if (!visible || !imageUrl) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      <View style={styles.container}>
        <StatusBar style="light" />

        {/* Top Header / Close Button */}
        {showOverlay && (
          <View style={[styles.header, { top: Math.max(16, insets.top + 8) }]}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="ปิดภาพขยาย"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              activeOpacity={0.8}
            >
              <X size={20} color="#ffffff" />
            </TouchableOpacity>
          </View>
        )}

        {/* Zoomable Image Container */}
        <ScrollView
          style={{ flex: 1, width: screenWidth }}
          contentContainerStyle={styles.scrollContent}
          centerContent={true}
          minimumZoomScale={1}
          maximumZoomScale={3.5}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          bouncesZoom={true}
        >
          <Pressable
            onPress={() => setShowOverlay((prev) => !prev)}
            style={{ width: screenWidth, height: screenHeight, justifyContent: 'center', alignItems: 'center' }}
          >
            <OfflineImage
              novelId={novelId}
              src={imageUrl}
              accessibilityLabel={caption || title || 'ภาพประกอบนิยาย'}
              color="#ffffff"
              style={{ width: screenWidth * 0.96, height: screenHeight * 0.82 }}
              resizeMode="contain"
            />
          </Pressable>
        </ScrollView>

        {/* Bottom Editorial Caption */}
        {showOverlay && (title || caption) && (
          <View style={[styles.captionContainer, { bottom: Math.max(24, insets.bottom + 16) }]}>
            {title ? <Text style={styles.captionTitle}>{title}</Text> : null}
            {caption ? <Text style={styles.captionText}>{caption}</Text> : null}
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    position: 'absolute',
    right: 20,
    zIndex: 100,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captionContainer: {
    position: 'absolute',
    left: 20,
    right: 20,
    backgroundColor: 'rgba(18, 18, 22, 0.88)',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    zIndex: 90,
  },
  captionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#f3f4f6',
    textAlign: 'center',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  captionText: {
    fontSize: 12.5,
    color: '#9ca3af',
    textAlign: 'center',
    lineHeight: 18,
  },
});
