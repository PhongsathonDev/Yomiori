import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Linking,
} from 'react-native';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowLeft, BookOpen, Images, ArrowDownUp } from 'lucide-react-native';
import {
  RootStackParamList,
  Novel,
  ReaderTheme,
  IllustrationItem,
  Character,
  ChapterListItem,
  ChapterOfflineStatus,
  ReadingProgress,
} from '../types';
import {
  fetchNovels,
  getAvailableChapterList,
  downloadChapterOnDemand,
  fetchIllustrations,
  fetchCharacters,
} from '../services/api';
import {
  getSavedTheme,
  readMetadata,
  getChapterOfflineStatus,
  withOfflineJob,
  clearNovelOfflineStorage,
  getNovelOfflineStats,
  getReadingProgress,
} from '../services/storage';
import { ImageLightboxModal } from '../components/ImageLightboxModal';
import { themes } from '../theme/colors';
import { getCachedTheme, setCachedTheme } from '../theme/themeCache';
import { getReadChapterIds } from '../services/chapterReadHistory';
import { isNovelList } from '../services/validation';
import bundledNovels from '../data/novels.json';
import { ScreenState } from '../components/ScreenState';
import { NovelDetailHero } from '../components/novel-detail/NovelDetailHero';
import { ChapterRow } from '../components/novel-detail/ChapterRow';
import { NovelGalleryTab } from '../components/novel-detail/NovelGalleryTab';
import { OfflineStorageModal } from '../components/novel-detail/OfflineStorageModal';

type DetailRouteProp = RouteProp<RootStackParamList, 'NovelDetail'>;
type DetailNavProp = NativeStackNavigationProp<RootStackParamList, 'NovelDetail'>;

interface Props {
  route: DetailRouteProp;
  navigation: DetailNavProp;
}

export const NovelDetailScreen: React.FC<Props> = (props) => (
  <NovelDetailContent key={props.route.params.novelId} {...props} />
);

const NovelDetailContent: React.FC<Props> = ({ route, navigation }) => {
  const { novelId } = route.params;
  const [novel, setNovel] = useState<Novel | null>(null);
  const [chapters, setChapters] = useState<ChapterListItem[]>([]);
  const [downloadedMap, setDownloadedMap] = useState<Record<string, ChapterOfflineStatus>>({});
  const [job, setJob] = useState<{ kind: 'single' | 'all' | 'clear'; chapterId?: string } | null>(
    null
  );
  const busy = useRef(false);
  const mounted = useRef(false);
  const requestId = useRef(0);
  const isDownloadingAll = job?.kind === 'all';
  const downloadingId = job?.chapterId;
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<ReaderTheme>(() => getCachedTheme());
  const [loading, setLoading] = useState(true);
  const [chaptersLoading, setChaptersLoading] = useState(true);
  const [readChapterIds, setReadChapterIds] = useState<string[]>([]);
  const [readingProgress, setReadingProgress] = useState<ReadingProgress | null>(null);
  const [chapterSort, setChapterSort] = useState<'asc' | 'desc'>('asc');
  const [historyError, setHistoryError] = useState(false);

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [storageStats, setStorageStats] = useState<{ count: number; totalBytes: number }>({
    count: 0,
    totalBytes: 0,
  });

  const [illustrations, setIllustrations] = useState<IllustrationItem[]>([]);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [characterVersion, setCharacterVersion] = useState(0);
  const [activeTab, setActiveTab] = useState<'chapters' | 'gallery'>('chapters');

  const [lightboxVisible, setLightboxVisible] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [lightboxTitle, setLightboxTitle] = useState<string | undefined>();
  const [lightboxCaption, setLightboxCaption] = useState<string | undefined>();

  const themeColors = themes[currentTheme];

  const loadReadHistory = useCallback(
    async (isActive: () => boolean) => {
      try {
        const [ids, progress] = await Promise.all([
          getReadChapterIds(novelId),
          getReadingProgress(novelId).catch(() => null),
        ]);
        if (isActive()) {
          setReadChapterIds(ids);
          setReadingProgress(progress);
          setHistoryError(false);
        }
      } catch {
        if (isActive()) setHistoryError(true);
      }
    },
    [novelId]
  );

  const loadData = useCallback(
    async (isActive: () => boolean, preferCache = true) => {
      void loadReadHistory(isActive);
      try {
        if (preferCache) {
          const [theme, catalog] = await Promise.all([
            getSavedTheme(),
            readMetadata('novels', isNovelList),
          ]);
          const initial = (catalog ?? (bundledNovels as Novel[])).find((n) => n.id === novelId);
          if (!isActive()) return;
          setCachedTheme(theme);
          setCurrentTheme(theme);
          if (initial) {
            setNovel(initial);
            setLoading(false);
          }
        }
        const [theme, novelList, chapterList] = await Promise.all([
          getSavedTheme(),
          fetchNovels(preferCache),
          getAvailableChapterList(novelId, preferCache),
        ]);
        if (!isActive()) return;
        setCachedTheme(theme);
        setCurrentTheme(theme);
        setNovel(novelList.find((n) => n.id === novelId) ?? null);
        setChapters(chapterList);
        setChaptersLoading(false);
        setError(false);
        setLoading(false);
        const statuses = await Promise.all(
          chapterList.map(
            async (ch) =>
              [ch.id, ch.offlineStatus ?? (await getChapterOfflineStatus(novelId, ch.id))] as const
          )
        );
        if (!isActive()) return;
        setDownloadedMap(Object.fromEntries(statuses));
      } catch {
        if (isActive()) setError(true);
      } finally {
        if (isActive()) {
          setLoading(false);
          setChaptersLoading(false);
        }
      }
    },
    [novelId, loadReadHistory]
  );

  useEffect(() => {
    mounted.current = true;
    const refresh = () => {
      if (busy.current) return;
      const id = ++requestId.current;
      const isActive = () => mounted.current && requestId.current === id;
      void (async () => {
        await loadData(isActive);
        if (isActive() && !busy.current) await loadData(isActive, false);
      })();
      void fetchIllustrations(novelId).then((data) => {
        if (mounted.current && requestId.current === id) setIllustrations(data);
      });
      void fetchCharacters(novelId, true).then((data) => {
        if (mounted.current && requestId.current === id) setCharacters(data);
      });
    };
    const unsubscribe = navigation.addListener('focus', refresh);
    refresh();
    return () => {
      mounted.current = false;
      unsubscribe();
    };
  }, [loadData, navigation, novelId]);

  const retry = () => {
    setLoading(true);
    const id = ++requestId.current;
    void loadData(() => mounted.current && requestId.current === id, false);
  };

  const handleRefresh = async () => {
    if (refreshing || busy.current) return;
    setRefreshing(true);
    const id = ++requestId.current;
    const isActive = () => mounted.current && requestId.current === id;
    try {
      await Promise.all([
        loadData(isActive, false),
        fetchCharacters(novelId).then((data) => {
          if (isActive()) {
            setCharacters(data);
            setCharacterVersion((version) => version + 1);
          }
        }),
        fetchIllustrations(novelId).then((data) => {
          if (isActive()) setIllustrations(data);
        }),
      ]);
    } finally {
      if (mounted.current) setRefreshing(false);
    }
  };

  const openLightbox = (url: string, title?: string, caption?: string) => {
    setLightboxUrl(url);
    setLightboxTitle(title);
    setLightboxCaption(caption);
    setLightboxVisible(true);
  };

  const openTranslationSource = async () => {
    if (!novel?.translationSource) return;
    try {
      await Linking.openURL(novel.translationSource.url);
    } catch {
      Alert.alert(
        'เปิดแหล่งแปลไทยไม่ได้',
        'กรุณาลองอีกครั้ง หรือนำลิงก์นี้ไปเปิดในเบราว์เซอร์:\n' + novel.translationSource.url
      );
    }
  };

  const refreshStorageStats = async () => {
    const stats = await getNovelOfflineStats(novelId);
    if (mounted.current) setStorageStats(stats);
  };

  const runJob = async (
    kind: 'single' | 'all' | 'clear',
    work: () => Promise<void>,
    chapterId?: string
  ) => {
    if (busy.current) return;
    busy.current = true;
    setJob({ kind, chapterId });
    requestId.current++;
    try {
      await withOfflineJob(novelId, work);
    } catch (cause) {
      if (mounted.current) {
        Alert.alert(
          'จัดการข้อมูลไม่ได้',
          cause instanceof Error ? cause.message : 'กรุณาลองอีกครั้ง'
        );
      }
    } finally {
      if (mounted.current) {
        await refreshStorageStats();
        setJob(null);
      }
      busy.current = false;
    }
  };

  const handleDownloadChapter = (chapterId: string) =>
    runJob(
      'single',
      async () => {
        const result = await downloadChapterOnDemand(novelId, chapterId);
        if (!mounted.current) return;
        setDownloadedMap((previous) => ({
          ...previous,
          [chapterId]: result.status === 'failed' ? previous[chapterId] ?? 'missing' : result.status,
        }));
        if (result.status === 'failed') {
          Alert.alert('ดาวน์โหลดไม่ได้', 'ตรวจสอบอินเทอร์เน็ตและพื้นที่เครื่อง แล้วลองอีกครั้ง');
        }
        if (result.status === 'text-only') {
          Alert.alert(
            'บันทึกข้อความแล้ว',
            'ภาพประกอบยังไม่ครบ แตะดาวน์โหลดอีกครั้งเพื่อโหลดภาพที่ขาด'
          );
        }
      },
      chapterId
    );

  const handleDownloadAll = (refreshText = false) =>
    runJob('all', async () => {
      const counts = { complete: 0, 'text-only': 0, failed: 0 };
      for (const chapter of chapters) {
        if (!mounted.current) break;
        if (
          refreshText
            ? !downloadedMap[chapter.id] || downloadedMap[chapter.id] === 'missing'
            : downloadedMap[chapter.id] === 'complete'
        ) {
          continue;
        }
        setJob({ kind: 'all', chapterId: chapter.id });
        const result = await downloadChapterOnDemand(novelId, chapter.id, refreshText);
        counts[result.status]++;
        if (mounted.current && result.status !== 'failed') {
          const status = result.status;
          setDownloadedMap((previous) => ({ ...previous, [chapter.id]: status }));
        }
      }
      if (mounted.current) {
        Alert.alert(
          refreshText
            ? 'ผลการอัปเดต (ตอนที่ไม่สำเร็จยังเก็บฉบับเดิมไว้)'
            : 'ผลการดาวน์โหลด',
          `ครบ ${counts.complete} ตอน\nข้อความพร้อม รูปยังไม่ครบ ${counts['text-only']} ตอน\nไม่สำเร็จ ${counts.failed} ตอน`
        );
      }
    });

  const handleClearAllOffline = () => {
    if (busy.current) return;
    Alert.alert(
      'ล้างข้อมูลออฟไลน์',
      'ลบไฟล์ที่ดาวน์โหลดของเรื่องนี้หรือไม่? ตอนที่มากับแอปยังอ่านได้ และตำแหน่งอ่านจะยังอยู่',
      [
        { text: 'ยกเลิก', style: 'cancel' },
        {
          text: 'ลบข้อมูล',
          style: 'destructive',
          onPress: () => {
            void runJob('clear', async () => {
              await clearNovelOfflineStorage(novelId);
              const statuses = await Promise.all(
                chapters.map(
                  async (chapter) =>
                    [chapter.id, await getChapterOfflineStatus(novelId, chapter.id)] as const
                )
              );
              if (mounted.current) {
                setDownloadedMap(Object.fromEntries(statuses));
                setShowSettingsModal(false);
                Alert.alert('ลบข้อมูลเรียบร้อย', 'ลบไฟล์ที่ดาวน์โหลดของเรื่องนี้แล้ว');
              }
            });
          },
        },
      ]
    );
  };

  const downloadedCount = Object.values(downloadedMap).filter((s) => s !== 'missing').length;
  const remainingCount = chapters.filter((c) => downloadedMap[c.id] !== 'complete').length;
  const resumeChapter = readingProgress
    ? chapters.find((c) => c.id === readingProgress.chapterId)
    : undefined;
  const firstChapter = chapters.find((c) => c.chapterNumber >= 1) ?? chapters[0];
  const orderedChapters = chapterSort === 'asc' ? chapters : [...chapters].reverse();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: themeColors.background }]}>
      <StatusBar style={themeColors.statusBar === 'dark' ? 'dark' : 'light'} />
      <NavigationBar hidden={false} style={currentTheme === 'dark' ? 'dark' : 'light'} />

      <View style={[styles.header, { borderBottomColor: themeColors.border }]}>
        <View style={styles.headerCenteredRow}>
          <TouchableOpacity style={styles.iconButton} accessibilityLabel="กลับ" onPress={() => navigation.goBack()}>
            <ArrowLeft size={22} color={themeColors.text} />
          </TouchableOpacity>

          <Text style={[styles.headerTitle, { color: themeColors.text }]} numberOfLines={1}>
            {novel?.title ?? 'รายละเอียด'}
          </Text>

          <View style={styles.headerSpacer} />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={themeColors.primary} />
        </View>
      ) : error || !novel ? (
        <ScreenState
          colors={themeColors}
          message={error ? 'โหลดรายละเอียดไม่ได้ กรุณาลองอีกครั้ง' : 'ไม่พบข้อมูลนิยายเรื่องนี้'}
          onRetry={retry}
          onBack={() => navigation.goBack()}
          backLabel="กลับชั้นหนังสือ"
        />
      ) : (
        <FlatList
          data={activeTab === 'chapters' ? orderedChapters : []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          initialNumToRender={16}
          maxToRenderPerBatch={16}
          windowSize={7}
          refreshControl={
            <RefreshControl
              testID="chapter-refresh"
              refreshing={refreshing}
              enabled={job === null}
              onRefresh={() => {
                void handleRefresh();
              }}
              tintColor={themeColors.primary}
              colors={[themeColors.primary]}
            />
          }
          ListHeaderComponent={
            <>
              <NovelDetailHero
                novel={novel}
                themeColors={themeColors}
                downloadedCount={downloadedCount}
                totalChapters={chapters.length}
                chaptersLoading={chaptersLoading}
                readingProgress={readingProgress}
                resumeChapter={resumeChapter}
                firstChapter={firstChapter}
                onStartOrResume={() => {
                  const target = resumeChapter ?? firstChapter;
                  if (target) {
                    navigation.navigate('Reader', { novelId: novel.id, chapterId: target.id });
                  }
                }}
                onOpenOfflineStorage={() => {
                  void refreshStorageStats();
                  setShowSettingsModal(true);
                }}
                onOpenTranslationSource={() => {
                  void openTranslationSource();
                }}
              />

              <View
                style={[
                  styles.tabSwitcher,
                  { backgroundColor: themeColors.surfaceSubtle },
                ]}
              >
                <TouchableOpacity
                  style={[
                    styles.tabButton,
                    activeTab === 'chapters' && { backgroundColor: themeColors.surfaceElevated },
                  ]}
                  accessibilityRole="tab"
                  accessibilityLabel="สารบัญ"
                  accessibilityState={{ selected: activeTab === 'chapters' }}
                  onPress={() => setActiveTab('chapters')}
                  activeOpacity={0.8}
                >
                  <BookOpen
                    size={16}
                    color={activeTab === 'chapters' ? themeColors.primary : themeColors.textMuted}
                  />
                  <Text
                    style={[
                      styles.tabText,
                      { color: activeTab === 'chapters' ? themeColors.primary : themeColors.textMuted },
                      activeTab === 'chapters' && styles.tabTextActive,
                    ]}
                  >
                    สารบัญ ({chapters.length})
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.tabButton,
                    activeTab === 'gallery' && { backgroundColor: themeColors.surfaceElevated },
                  ]}
                  accessibilityRole="tab"
                  accessibilityLabel="ภาพและตัวละคร"
                  accessibilityState={{ selected: activeTab === 'gallery' }}
                  onPress={() => setActiveTab('gallery')}
                  activeOpacity={0.8}
                >
                  <Images
                    size={16}
                    color={activeTab === 'gallery' ? themeColors.primary : themeColors.textMuted}
                  />
                  <Text
                    style={[
                      styles.tabText,
                      { color: activeTab === 'gallery' ? themeColors.primary : themeColors.textMuted },
                      activeTab === 'gallery' && styles.tabTextActive,
                    ]}
                  >
                    ภาพ & ตัวละคร ({illustrations.length + characters.length})
                  </Text>
                </TouchableOpacity>
              </View>

              {activeTab === 'chapters' && (
                <>
                  {chapters.length > 1 && (
                    <View style={styles.chaptersToolbar}>
                      <Text style={[styles.chaptersCountText, { color: themeColors.textMuted }]}>
                        ทั้งหมด {chapters.length} ตอน
                      </Text>
                      <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel="สลับลำดับตอน"
                        onPress={() => setChapterSort((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
                        style={[styles.sortOrderBtn, { backgroundColor: themeColors.surfaceSubtle }]}
                      >
                        <ArrowDownUp size={13} color={themeColors.primary} />
                        <Text style={[styles.sortOrderText, { color: themeColors.primary }]}>
                          {chapterSort === 'asc' ? 'ตอนแรก → ล่าสุด' : 'ล่าสุด → ตอนแรก'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  {historyError && (
                    <ScreenState
                      colors={themeColors}
                      message="ยังโหลดประวัติการอ่านไม่ได้"
                      onRetry={() => {
                        void loadReadHistory(() => mounted.current);
                      }}
                    />
                  )}
                  {chaptersLoading ? (
                    <View style={{ paddingVertical: 24 }}>
                      <ActivityIndicator color={themeColors.primary} />
                    </View>
                  ) : (
                    chapters.length === 0 && (
                      <ScreenState
                        colors={themeColors}
                        message="ยังไม่มีตอนให้อ่าน"
                        onRetry={retry}
                      />
                    )
                  )}
                </>
              )}
            </>
          }
          renderItem={({ item: ch }) => (
            <ChapterRow
              chapter={ch}
              offlineStatus={downloadedMap[ch.id] ?? 'missing'}
              isDownloading={downloadingId === ch.id}
              isRead={readChapterIds.includes(ch.id)}
              disableActions={job !== null}
              themeColors={themeColors}
              onPress={() =>
                navigation.navigate('Reader', { novelId: novel.id, chapterId: ch.id })
              }
              onDownload={() => {
                void handleDownloadChapter(ch.id);
              }}
            />
          )}
          ListFooterComponent={
            activeTab === 'gallery' ? (
              <NovelGalleryTab
                novelId={novelId}
                characters={characters}
                characterVersion={characterVersion}
                illustrations={illustrations}
                themeColors={themeColors}
                onOpenLightbox={openLightbox}
              />
            ) : undefined
          }
        />
      )}

      <ImageLightboxModal
        visible={lightboxVisible}
        imageUrl={lightboxUrl}
        title={lightboxTitle}
        caption={lightboxCaption}
        novelId={novelId}
        onClose={() => setLightboxVisible(false)}
      />

      <OfflineStorageModal
        visible={showSettingsModal}
        themeColors={themeColors}
        downloadedCount={downloadedCount}
        totalChapters={chapters.length}
        remainingCount={remainingCount}
        totalBytes={storageStats.totalBytes}
        isBusy={job !== null}
        isDownloadingAll={isDownloadingAll}
        downloadingId={downloadingId}
        onClose={() => setShowSettingsModal(false)}
        onDownloadAll={(refreshText) => {
          void handleDownloadAll(refreshText);
        }}
        onClearAll={handleClearAllOffline}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerCenteredRow: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: 44,
  },
  headerTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    flex: 1,
    marginHorizontal: 8,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 40,
  },
  tabSwitcher: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
    marginVertical: 12,
    gap: 4,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 9,
    gap: 8,
  },
  tabText: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  tabTextActive: {
    fontWeight: '700',
  },
  chaptersToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 2,
  },
  chaptersCountText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  sortOrderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  sortOrderText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
