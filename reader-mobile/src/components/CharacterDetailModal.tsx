import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, Sparkles, User } from 'lucide-react-native';
import { Character, ReaderTheme } from '../types';
import { themes } from '../theme/colors';

interface Props {
  visible: boolean;
  character: Character | null;
  theme: ReaderTheme;
  avatarVersion?: number;
  onClose: () => void;
}

const LOCAL_AVATARS: Record<string, any> = {
  '/illustrations/char_rino.jpg': require('../../assets/illustrations/char_rino.jpg'),
  '/illustrations/char_toya.png': require('../../assets/illustrations/char_toya.png'),
  '/illustrations/char_mei.png': require('../../assets/illustrations/char_mei.png'),
  '/illustrations/char_shion.png': require('../../assets/illustrations/char_shion.png'),
  '/illustrations/char_urushibara.png': require('../../assets/illustrations/char_urushibara.png'),
  '/illustrations/char_ayamori.png': require('../../assets/illustrations/char_ayamori.png'),
};

export function getAvatarSource(avatarUrl?: string, version = 0) {
  if (!avatarUrl) return null;
  if (LOCAL_AVATARS[avatarUrl]) return LOCAL_AVATARS[avatarUrl];
  const uri = avatarUrl.startsWith('http')
    ? avatarUrl
    : `https://phongsathondev.github.io/Yomiori/${avatarUrl.replace(/^\//, '')}`;
  // The avatar filename is stable on the CDN; a version query makes a pull-to-refresh
  // bypass React Native's image cache when the underlying picture changes.
  return { uri: version > 0 ? `${uri}${uri.includes('?') ? '&' : '?'}v=${version}` : uri };
}

export const CharacterDetailModal: React.FC<Props> = ({
  visible,
  character,
  theme,
  avatarVersion,
  onClose,
}) => {
  if (!character) return null;

  const themeColors = themes[theme];
  const charColor = character.color || themeColors.primary;
  const avatarSource = getAvatarSource(character.avatarUrl, avatarVersion);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          accessible={false}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: themeColors.overlay }]}
        />
        <SafeAreaView
          edges={['bottom']}
          accessibilityViewIsModal
          style={[
            styles.sheet,
            {
              backgroundColor: themeColors.surfaceSheet,
              borderColor: themeColors.border,
            },
          ]}
        >
          <View style={[styles.sheetHandle, { backgroundColor: themeColors.sheetHandle }]} />
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="ปิดข้อมูลตัวละคร"
            style={styles.closeBtn}
            onPress={onClose}
          >
            <X size={20} color={themeColors.textMuted} />
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            <View style={styles.avatarWrapper}>
              {avatarSource ? (
                <Image
                  source={avatarSource}
                  style={[styles.bigAvatar, { borderColor: charColor }]}
                  resizeMode="cover"
                />
              ) : (
                <View
                  style={[
                    styles.bigAvatarPlaceholder,
                    { borderColor: charColor, backgroundColor: `${charColor}18` },
                  ]}
                >
                  <User size={44} color={charColor} />
                </View>
              )}
              <View style={[styles.colorBadge, { backgroundColor: charColor, borderColor: themeColors.surfaceSheet }]} />
            </View>

            <Text style={[styles.charName, { color: themeColors.text }]}>
              {character.name}
            </Text>

            {character.role ? (
              <View style={[styles.roleBadge, { backgroundColor: `${charColor}18` }]}>
                <Sparkles size={12} color={charColor} />
                <Text style={[styles.roleText, { color: charColor }]}>
                  {character.role}
                </Text>
              </View>
            ) : null}

            {character.aliases && character.aliases.length > 0 ? (
              <View style={styles.aliasContainer}>
                <Text style={[styles.aliasLabel, { color: themeColors.textMuted }]}>
                  ชื่อเรียกอื่น / สรรพนาม
                </Text>
                <View style={styles.aliasChips}>
                  {character.aliases.map((alias, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.aliasChip,
                        { backgroundColor: themeColors.primaryBg },
                      ]}
                    >
                      <Text style={[styles.aliasText, { color: themeColors.primary }]}>
                        {alias}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {character.description ? (
              <View
                style={[
                  styles.descCard,
                  { backgroundColor: themeColors.surfaceSubtle, borderColor: themeColors.border },
                ]}
              >
                <Text style={[styles.descTitle, { color: themeColors.text }]}>
                  ข้อมูลและบุคลิกตัวละคร
                </Text>
                <Text style={[styles.descBody, { color: themeColors.narrationText }]}>
                  {character.description}
                </Text>
              </View>
            ) : null}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '80%',
    alignSelf: 'center',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 4,
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 10,
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 12,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  bigAvatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 2.5,
  },
  bigAvatarPlaceholder: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 2.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2.5,
  },
  charName: {
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 6,
    marginBottom: 14,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  aliasContainer: {
    width: '100%',
    marginBottom: 14,
  },
  aliasLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    marginBottom: 6,
  },
  aliasChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  aliasChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  aliasText: {
    fontSize: 12,
    fontWeight: '600',
  },
  descCard: {
    width: '100%',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  descTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    marginBottom: 5,
  },
  descBody: {
    fontSize: 13.5,
    lineHeight: 21,
  },
});
