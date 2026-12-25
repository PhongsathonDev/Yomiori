import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { Sparkles, Users } from 'lucide-react-native';
import { Character, IllustrationItem } from '../../types';
import { ThemeColors } from '../../theme/colors';
import { OfflineImage } from '../OfflineImage';
import { getIllustrationUrl } from '../../services/storage';

const IllustrationCard: React.FC<{
  novelId: string;
  item: IllustrationItem;
  colors: ThemeColors;
  onOpen: () => void;
}> = ({ novelId, item, colors, onOpen }) => {
  const [aspectRatio, setAspectRatio] = useState(0);
  const typeBadge =
    item.type === 'color_spread'
      ? 'ภาพสีเปิดเล่ม'
      : item.type === 'cover'
        ? 'ภาพปก'
        : 'ภาพประกอบ';

  return (
    <TouchableOpacity
      style={[styles.illustrationGridItem, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
      activeOpacity={0.85}
      onPress={onOpen}
    >
      <View
        style={[
          styles.illustrationImageFrame,
          aspectRatio > 0 ? { aspectRatio } : styles.illustrationImageFallback,
          { backgroundColor: colors.card },
        ]}
      >
        <OfflineImage
          novelId={novelId}
          src={item.filename}
          style={StyleSheet.absoluteFill}
          resizeMode="contain"
          color={colors.primary}
          onLoad={(event) => {
            const { width, height } = event.nativeEvent.source;
            if (width > 0 && height > 0) setAspectRatio(width / height);
          }}
        />
        <View style={styles.gridItemOverlay}>
          <View style={[styles.gridTypeBadge, { backgroundColor: 'rgba(0,0,0,0.68)' }]}>
            <Text style={styles.gridTypeBadgeText}>{typeBadge}</Text>
          </View>
        </View>
      </View>
      <View style={styles.gridItemBody}>
        <Text style={[styles.gridItemTitle, { color: colors.text }]} numberOfLines={1}>
          {item.title}
        </Text>
        {item.caption ? (
          <Text style={[styles.gridItemCaption, { color: colors.textMuted }]} numberOfLines={2}>
            {item.caption}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

interface NovelGalleryTabProps {
  novelId: string;
  characters: Character[];
  characterVersion: number;
  illustrations: IllustrationItem[];
  themeColors: ThemeColors;
  onOpenLightbox: (url: string, title?: string, caption?: string) => void;
}

export const NovelGalleryTab: React.FC<NovelGalleryTabProps> = ({
  novelId,
  characters,
  characterVersion,
  illustrations,
  themeColors,
  onOpenLightbox,
}) => (
  <View style={styles.galleryContainer}>
    {characters.length > 0 && (
      <View style={styles.gallerySection}>
        <View style={styles.sectionHeaderRow}>
          <Users size={16} color={themeColors.primary} />
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
            ตัวละครหลัก ({characters.length})
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.charactersScroll}
        >
          {characters.map((char) => {
            const avatarBase = char.avatarUrl
              ? `https://phongsathondev.github.io/Yomiori/${char.avatarUrl.replace(/^\//, '')}`
              : null;
            const avatarUri =
              avatarBase && characterVersion > 0
                ? `${avatarBase}${avatarBase.includes('?') ? '&' : '?'}v=${characterVersion}`
                : avatarBase;
            return (
              <TouchableOpacity
                key={char.id}
                style={[
                  styles.characterCard,
                  { backgroundColor: themeColors.card, borderColor: themeColors.cardBorder },
                ]}
                activeOpacity={0.8}
                onPress={() => {
                  if (avatarUri) {
                    onOpenLightbox(avatarUri, char.name, char.description || char.role);
                  }
                }}
              >
                {avatarUri ? (
                  <Image source={{ uri: avatarUri }} style={styles.charAvatar} resizeMode="cover" />
                ) : (
                  <View style={[styles.charAvatarPlaceholder, { backgroundColor: `${char.color}20` }]}>
                    <Text style={[styles.charInitial, { color: char.color }]}>
                      {char.name.charAt(0)}
                    </Text>
                  </View>
                )}
                <View style={styles.charCardBody}>
                  <Text style={[styles.charName, { color: themeColors.text }]} numberOfLines={1}>
                    {char.name}
                  </Text>
                  <View style={[styles.charRoleBadge, { backgroundColor: `${char.color}18` }]}>
                    <Text style={[styles.charRoleText, { color: char.color }]} numberOfLines={1}>
                      {char.role}
                    </Text>
                  </View>
                  {char.description ? (
                    <Text style={[styles.charDesc, { color: themeColors.textMuted }]} numberOfLines={3}>
                      {char.description}
                    </Text>
                  ) : null}
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    )}

    <View style={styles.gallerySection}>
      <View style={styles.sectionHeaderRow}>
        <Sparkles size={16} color={themeColors.primary} />
        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
          ภาพประกอบนิยายทางการ ({illustrations.length})
        </Text>
      </View>

      {illustrations.length === 0 && (
        <Text style={{ color: themeColors.textMuted }}>ยังไม่มีภาพประกอบที่แสดงได้</Text>
      )}
      <View style={styles.illustrationsGrid}>
        {illustrations.map((item) => (
          <IllustrationCard
            key={item.id}
            novelId={novelId}
            item={item}
            colors={themeColors}
            onOpen={() =>
              onOpenLightbox(getIllustrationUrl(novelId, item.filename), item.title, item.caption)
            }
          />
        ))}
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  galleryContainer: {
    paddingBottom: 24,
  },
  gallerySection: {
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  charactersScroll: {
    paddingVertical: 4,
    gap: 12,
  },
  characterCard: {
    width: 175,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    paddingBottom: 8,
  },
  charAvatar: {
    width: '100%',
    height: 150,
    backgroundColor: '#eee',
  },
  charAvatarPlaceholder: {
    width: '100%',
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  charInitial: {
    fontSize: 36,
    fontWeight: '700',
  },
  charCardBody: {
    padding: 10,
  },
  charName: {
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 4,
  },
  charRoleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 6,
  },
  charRoleText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  charDesc: {
    fontSize: 11.5,
    lineHeight: 16,
  },
  illustrationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  illustrationGridItem: {
    width: '48.2%',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  illustrationImageFrame: {
    width: '100%',
    overflow: 'hidden',
  },
  illustrationImageFallback: {
    width: '100%',
    height: 220,
  },
  gridItemOverlay: {
    position: 'absolute',
    top: 6,
    left: 6,
  },
  gridTypeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  gridTypeBadgeText: {
    color: '#ffffff',
    fontSize: 9.5,
    fontWeight: '600',
  },
  gridItemBody: {
    padding: 8,
  },
  gridItemTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 2,
  },
  gridItemCaption: {
    fontSize: 10.5,
    lineHeight: 14,
  },
});
