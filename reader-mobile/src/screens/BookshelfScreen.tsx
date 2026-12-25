import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, FlatList, TextInput,
  RefreshControl, Modal, Alert, ActivityIndicator,
} from 'react-native';
import { NavigationBar } from 'expo-navigation-bar';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Play, Sun, Moon, Coffee, Search, X, MoreHorizontal, ArrowDownUp, Check, ArchiveRestore, SlidersHorizontal } from 'lucide-react-native';
import { Novel, RootStackParamList, ReaderTheme, ReadingProgress, ChapterListItem } from '../types';
import { fetchNovels, getAvailableChapterList } from '../services/api';
import { getSavedTheme, saveTheme, getReadingProgress } from '../services/storage';
import {
  ShelfStatuses, ShelfTab, ShelfSort, getShelfStatuses, saveShelfStatus,
  getShelfSort, saveShelfSort, selectShelfNovels, selectContinueNovel,
} from '../services/bookshelf';
import { themes } from '../theme/colors';
import { getCachedTheme, setCachedTheme } from '../theme/themeCache';
import bundledNovels from '../data/novels.json';
import { ScreenState } from '../components/ScreenState';
import { BookCover } from '../components/BookCover';

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, 'Bookshelf'> };
const tabs: { value: ShelfTab; label: string }[] = [
  { value: 'active', label: 'ชั้นหนังสือ' }, { value: 'completed', label: 'อ่านจบแล้ว' }, { value: 'all', label: 'ทั้งหมด' },
];

export const BookshelfScreen: React.FC<Props> = ({ navigation }) => {
  const [novels, setNovels] = useState<Novel[]>(bundledNovels as Novel[]);
  const novelsRef = useRef(novels);
  const [currentTheme, setCurrentTheme] = useState<ReaderTheme>(() => getCachedTheme());
  const [progress, setProgress] = useState<Record<string, ReadingProgress | null>>({});
  const [chapters, setChapters] = useState<Record<string, ChapterListItem[]>>({});
  const [statuses, setStatuses] = useState<ShelfStatuses>({});
  const [personalReady, setPersonalReady] = useState(false);
  const [personalError, setPersonalError] = useState(false);
  const [catalogError, setCatalogError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<ShelfTab>('active');
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('all');
  const [sort, setSort] = useState<ShelfSort>('recent');
  const [menuNovel, setMenuNovel] = useState<Novel | null>(null);
  const [showSort, setShowSort] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [saving, setSaving] = useState(false);
  const mounted = useRef(false);
  const request = useRef(0);
  const personalRevision = useRef(0);
  const writing = useRef(false);
  const listRef = useRef<FlatList<Novel>>(null);
  const colors = themes[currentTheme];

  const loadData = useCallback(async (isActive: () => boolean) => {
    const loadPersonal = async (list: Novel[]) => {
      const revision = personalRevision.current;
      try {
        const [savedStatuses, savedSort, savedProgress] = await Promise.all([
          getShelfStatuses(list.map(novel => novel.id)), getShelfSort(),
          Promise.all(list.map(async novel => [novel.id, await getReadingProgress(novel.id)] as const)),
        ]);
        if (!isActive() || revision !== personalRevision.current) return;
        setStatuses(savedStatuses);
        setSort(savedSort);
        setProgress(Object.fromEntries(savedProgress));
        setPersonalReady(true);
        setPersonalError(false);
      } catch {
        if (isActive() && revision === personalRevision.current) setPersonalError(true);
      }
    };
    const loadChapters = async (list: Novel[]) => {
      await Promise.all(list.map(async novel => {
        try {
          const available = await getAvailableChapterList(novel.id, true);
          if (isActive()) setChapters(previous => ({ ...previous, [novel.id]: available }));
        } catch { /* Counts are secondary; keep the catalog and personal state usable. */ }
      }));
    };
    // Personal state and the local catalog do not wait for the remote catalog.
    void loadPersonal(novelsRef.current);
    void getSavedTheme().then(theme => { setCachedTheme(theme); if (isActive()) setCurrentTheme(theme); });
    try {
      const cached = await fetchNovels(true);
      if (!isActive()) return;
      novelsRef.current = cached;
      setNovels(cached);
      void loadPersonal(cached);
      void loadChapters(cached);
      const fresh = await fetchNovels();
      if (!isActive()) return;
      novelsRef.current = fresh;
      setNovels(fresh);
      setCatalogError(false);
      await Promise.all([loadPersonal(fresh), loadChapters(fresh)]);
    } catch {
      if (isActive()) setCatalogError(true);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    const refresh = () => {
      const id = ++request.current;
      void loadData(() => mounted.current && id === request.current);
    };
    const unsubscribe = navigation.addListener('focus', refresh);
    refresh();
    return () => { mounted.current = false; unsubscribe(); };
  }, [navigation, loadData]);

  const refresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    const id = ++request.current;
    try { await loadData(() => mounted.current && id === request.current); }
    finally { if (mounted.current) setRefreshing(false); }
  };

  const changeStatus = async () => {
    if (!menuNovel || writing.current || !personalReady) return;
    const id = menuNovel.id;
    const next = statuses[id] === 'completed' ? 'active' : 'completed';
    writing.current = true;
    personalRevision.current++;
    setSaving(true);
    try {
      await saveShelfStatus(id, next);
      if (mounted.current) {
        setStatuses(previous => ({ ...previous, [id]: next }));
        setMenuNovel(null);
      }
    } catch {
      if (mounted.current) Alert.alert('บันทึกสถานะไม่ได้', 'สถานะเดิมยังอยู่ กรุณาลองอีกครั้ง');
    } finally {
      personalRevision.current++;
      writing.current = false;
      if (mounted.current) setSaving(false);
    }
  };

  const changeSort = async (next: ShelfSort) => {
    if (writing.current || !personalReady) return;
    writing.current = true;
    personalRevision.current++;
    setSaving(true);
    try {
      await saveShelfSort(next);
      if (mounted.current) { setSort(next); setShowSort(false); }
    } catch {
      if (mounted.current) Alert.alert('บันทึกการเรียงไม่ได้', 'กรุณาลองอีกครั้ง');
    } finally {
      personalRevision.current++;
      writing.current = false;
      if (mounted.current) setSaving(false);
    }
  };

  const toggleTheme = async () => {
    const next = currentTheme === 'light' ? 'sepia' : currentTheme === 'sepia' ? 'dark' : 'light';
    setCachedTheme(next);
    setCurrentTheme(next);
    try { await saveTheme(next); }
    catch { if (mounted.current) Alert.alert('บันทึกธีมไม่ได้', 'กรุณาลองอีกครั้ง'); }
  };

  const visible = selectShelfNovels(novels, statuses, progress, tab, query, tag, sort);
  const continueNovel = personalReady ? selectContinueNovel(novels, statuses, progress) : undefined;
  const continueProgress = continueNovel ? progress[continueNovel.id] : null;
  const allTags = Array.from(new Set(novels.flatMap(novel => novel.tags ?? [])));
  const completedCount = novels.filter(novel => statuses[novel.id] === 'completed').length;
  const counts = { active: novels.length - completedCount, completed: completedCount, all: novels.length };
  const clearFilters = () => { setQuery(''); setTag('all'); };
  const chooseTab = (next: ShelfTab) => {
    setTab(next);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  };
  const readLabel = (novel: Novel) => {
    if (statuses[novel.id] === 'completed') return 'อ่านจบแล้ว';
    const last = progress[novel.id];
    if (!last) return 'ยังไม่เริ่ม';
    const chapter = chapters[novel.id]?.find(item => item.id === last.chapterId);
    return chapter ? `อ่านถึงตอนที่ ${chapter.chapterNumber}` : 'อ่านค้างไว้';
  };
  const closeSheet = () => { if (!writing.current) { setMenuNovel(null); setShowSort(false); setShowFilters(false); } };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={colors.statusBar} />
      <NavigationBar hidden={false} style={currentTheme === 'dark' ? 'dark' : 'light'} />
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerInner}>
          <View style={styles.brand}>
            <Text style={[styles.appTitle, { color: colors.primary }]}>Yomiori</Text>
            <Text style={[styles.appSubtitle, { color: colors.textMuted }]}>読織</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="เปลี่ยนธีม"
            onPress={() => { void toggleTheme(); }}
            style={[styles.themeButton, { backgroundColor: colors.surfaceSubtle }]}
          >
            {currentTheme === 'light' ? <Sun size={18} color={colors.primary} /> : currentTheme === 'sepia' ? <Coffee size={18} color={colors.primary} /> : <Moon size={18} color={colors.primary} />}
          </Pressable>
        </View>
      </View>
      <FlatList
        ref={listRef}
        data={personalReady ? visible : []}
        numColumns={2}
        keyExtractor={novel => novel.id}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.row}
        initialNumToRender={8}
        windowSize={5}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { void refresh(); }} tintColor={colors.primary} colors={[colors.primary]} />}
        ListHeaderComponent={<View style={styles.listHeader}>
          {continueNovel && continueProgress && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`อ่านต่อ ${continueNovel.title}`}
              onPress={() => navigation.navigate('Reader', { novelId: continueNovel.id, chapterId: continueProgress.chapterId })}
              style={[styles.continueCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.cardBorder }]}
            >
              <BookCover uri={continueNovel.coverUrl} style={styles.continueCover} />
              <View style={styles.continueInfo}>
                <Text numberOfLines={2} style={[styles.continueTitle, { color: colors.text }]}>{continueNovel.title}</Text>
                <Text numberOfLines={1} style={[styles.small, { color: colors.textMuted }]}>
                  {readLabel(continueNovel)} · {Math.round(continueProgress.scrollPercent)}%
                </Text>
                <View style={[styles.continueTrack, { backgroundColor: colors.progressTrack }]}>
                  <View style={[styles.continueFill, { backgroundColor: colors.progressBar, width: `${Math.min(100, Math.max(4, Math.round(continueProgress.scrollPercent)))}%` }]} />
                </View>
              </View>
              <View style={[styles.continuePill, { backgroundColor: colors.primary }]}>
                <Play size={14} color="#ffffff" fill="#ffffff" />
                <Text style={styles.continuePillText}>อ่านต่อ</Text>
              </View>
            </Pressable>
          )}

          <View style={styles.toolbarRow}>
            <View style={[styles.search, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
              <Search size={16} color={colors.textMuted} />
              <TextInput
                accessibilityLabel="ค้นหานิยาย"
                placeholder="ค้นหาชื่อเรื่องหรือผู้เขียน"
                placeholderTextColor={colors.textMuted}
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
                style={[styles.searchInput, { color: colors.text }]}
              />
              {!!query && (
                <Pressable accessibilityRole="button" accessibilityLabel="ล้างคำค้น" onPress={() => setQuery('')} style={styles.clearBtn}>
                  <X size={16} color={colors.textMuted} />
                </Pressable>
              )}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="กรองตามแนว"
              disabled={!personalReady}
              onPress={() => setShowFilters(true)}
              style={[
                styles.toolIconBtn,
                {
                  backgroundColor: tag === 'all' ? colors.surfaceElevated : colors.primaryBg,
                  borderColor: tag === 'all' ? colors.border : colors.primary,
                },
              ]}
            >
              <SlidersHorizontal size={16} color={tag === 'all' ? colors.textMuted : colors.primary} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="เลือกการเรียงเรื่อง"
              disabled={!personalReady}
              onPress={() => setShowSort(true)}
              style={[
                styles.toolIconBtn,
                {
                  backgroundColor: sort === 'recent' ? colors.surfaceElevated : colors.primaryBg,
                  borderColor: sort === 'recent' ? colors.border : colors.primary,
                },
              ]}
            >
              <ArrowDownUp size={16} color={sort === 'recent' ? colors.textMuted : colors.primary} />
            </Pressable>
          </View>

          <View style={[styles.tabsTrack, { backgroundColor: colors.surfaceSubtle }]}>
            {tabs.map(item => {
              const active = tab === item.value;
              return (
                <Pressable
                  key={item.value}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onPress={() => chooseTab(item.value)}
                  style={[
                    styles.tabPill,
                    active && { backgroundColor: colors.surfaceElevated },
                  ]}
                >
                  <Text numberOfLines={1} style={[styles.tabText, { color: active ? colors.primary : colors.textMuted }]}>
                    {item.label}
                  </Text>
                  <Text style={[styles.tabCountText, { color: active ? colors.primary : colors.textMuted }]}>
                    {personalReady ? counts[item.value] : '…'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {(tag !== 'all' || sort !== 'recent') && (
            <View style={styles.activeChipsRow}>
              <Text style={[styles.small, styles.flex, { color: colors.textMuted }]}>
                {personalReady ? `${visible.length} เรื่อง` : 'กำลังโหลด'}
                {sort === 'title' ? ' · เรียงตามชื่อเรื่อง' : ''}
              </Text>
              {tag !== 'all' && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`ล้างตัวกรอง ${tag}`}
                  onPress={() => setTag('all')}
                  style={[styles.activeTagChip, { backgroundColor: colors.primaryBg }]}
                >
                  <Text style={[styles.activeTagText, { color: colors.primary }]}>{tag}</Text>
                  <X size={12} color={colors.primary} />
                </Pressable>
              )}
            </View>
          )}
          {personalError && <ScreenState colors={colors} message="โหลดสถานะชั้นหนังสือไม่ได้" onRetry={() => { void refresh(); }} />}
          {catalogError && <ScreenState colors={colors} message="รีเฟรชข้อมูลบางส่วนไม่ได้ ยังเปิดเรื่องที่มีในเครื่องได้" onRetry={() => { void refresh(); }} />}
        </View>}
        ListEmptyComponent={!personalReady ? (!personalError ? <ActivityIndicator accessibilityLabel="กำลังโหลดสถานะชั้นหนังสือ" color={colors.primary} /> : undefined) : <ScreenState colors={colors}
          message={query.trim() || tag !== 'all' ? 'ไม่พบเรื่องที่ตรงกับตัวกรอง' : tab === 'completed' ? 'ยังไม่มีเรื่องที่ทำเครื่องหมายว่าอ่านจบแล้ว' : tab === 'active' && completedCount > 0 ? 'อ่านจบทุกเรื่องแล้ว เลือกดูเรื่องเก่าได้ที่แท็บอ่านจบแล้ว' : 'ยังไม่มีนิยายในชั้นหนังสือ'}
          onBack={query.trim() || tag !== 'all' ? clearFilters : tab === 'active' && completedCount > 0 ? () => chooseTab('completed') : undefined}
          backLabel={query.trim() || tag !== 'all' ? 'ล้างตัวกรอง' : 'ดูเรื่องที่อ่านจบแล้ว'} />}
        renderItem={({ item: novel }) => {
          const chCount = chapters[novel.id]?.length;
          const isCompleted = statuses[novel.id] === 'completed';
          const isEmptyNovel = chCount === 0;
          return (
            <View style={[styles.book, { backgroundColor: colors.surfaceElevated, borderColor: colors.cardBorder }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`รายละเอียด ${novel.title}`}
                accessibilityHint={novel.tags?.length ? `แท็กหลัก: ${novel.tags.slice(0, 2).join(', ')} ดูแท็กทั้งหมดในรายละเอียด` : undefined}
                onPress={() => navigation.navigate('NovelDetail', { novelId: novel.id })}
                onLongPress={() => setMenuNovel(novel)}
              >
                <View style={styles.coverWrap}>
                  <BookCover uri={novel.coverUrl} style={[styles.cover, isEmptyNovel && styles.coverDimmed]} />
                  <View style={[styles.coverBadge, { backgroundColor: isCompleted ? colors.primary : 'rgba(18, 16, 15, 0.76)' }]}>
                    <Text numberOfLines={1} style={styles.coverBadgeText}>
                      {chCount === undefined ? 'กำลังโหลด' : isEmptyNovel ? 'เร็วๆ นี้' : `${chCount} ตอน`}
                    </Text>
                  </View>
                </View>
                <View style={styles.bookInfo}>
                  <Text numberOfLines={2} style={[styles.bookTitle, { color: colors.text }]}>{novel.title}</Text>
                </View>
              </Pressable>
              <View style={styles.bookFooter}>
                <View style={styles.bookMetaCol}>
                  <Text
                    numberOfLines={1}
                    style={[styles.bookStatus, { color: isCompleted ? colors.primary : colors.textMuted }]}
                  >
                    {readLabel(novel)}
                  </Text>
                  {!!novel.tags?.[0] && (
                    <Text numberOfLines={1} style={[styles.bookPrimaryTag, { color: colors.textMuted }]}>
                      {novel.tags[0]}
                    </Text>
                  )}
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`จัดการ ${novel.title}`}
                  hitSlop={8}
                  onPress={() => setMenuNovel(novel)}
                  style={styles.bookMenuBtn}
                >
                  <MoreHorizontal size={18} color={colors.textMuted} />
                </Pressable>
              </View>
            </View>
          );
        }}
      />
      <Modal visible={!!menuNovel || showSort || showFilters} transparent animationType="fade" onRequestClose={closeSheet}>
        <View style={styles.modalRoot}>
          <Pressable accessible={false} onPress={closeSheet} style={[styles.backdrop, { backgroundColor: colors.overlay }]} />
          <SafeAreaView edges={['bottom']} accessibilityViewIsModal style={[styles.sheet, { backgroundColor: colors.surfaceSheet, borderColor: colors.border }]}>
            <View style={[styles.sheetHandle, { backgroundColor: colors.sheetHandle }]} />
            <ScrollView contentContainerStyle={styles.sheetContent}>
              <Text accessibilityRole="header" style={[styles.sheetTitle, { color: colors.text }]}>{menuNovel?.title ?? (showSort ? 'เรียงเรื่อง' : 'กรองตามแนว')}</Text>
              {menuNovel ? <Pressable accessibilityRole="button" disabled={saving} onPress={() => { void changeStatus(); }} style={[styles.sheetAction, { backgroundColor: colors.primaryBg }]}>
                {saving ? <ActivityIndicator color={colors.primary} /> : statuses[menuNovel.id] === 'completed' ? <ArchiveRestore size={20} color={colors.primary} /> : <Check size={20} color={colors.primary} />}
                <Text style={[styles.actionText, { color: colors.primary }]}>{statuses[menuNovel.id] === 'completed' ? 'ย้ายกลับชั้นหนังสือ' : 'ทำเครื่องหมายว่าอ่านจบแล้ว'}</Text>
              </Pressable> : showSort ? <>
                <Pressable accessibilityRole="radio" accessibilityState={{ checked: sort === 'recent' }} disabled={saving} onPress={() => { void changeSort('recent'); }} style={[styles.sheetAction, { backgroundColor: sort === 'recent' ? colors.primaryBg : colors.surfaceSubtle }]}>
                  <Text style={[styles.actionText, styles.flex, { color: colors.text }]}>อ่านล่าสุดก่อน</Text>
                  {sort === 'recent' && <Check size={20} color={colors.primary} />}
                </Pressable>
                <Pressable accessibilityRole="radio" accessibilityState={{ checked: sort === 'title' }} disabled={saving} onPress={() => { void changeSort('title'); }} style={[styles.sheetAction, { backgroundColor: sort === 'title' ? colors.primaryBg : colors.surfaceSubtle }]}>
                  <Text style={[styles.actionText, styles.flex, { color: colors.text }]}>ชื่อเรื่อง</Text>
                  {sort === 'title' && <Check size={20} color={colors.primary} />}
                </Pressable>
              </> : (
                <View style={styles.sheetTags}>
                  {['all', ...allTags].map(value => {
                    const active = tag === value;
                    return (
                      <Pressable
                        key={value}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => { setTag(value); setShowFilters(false); }}
                        style={[styles.sheetTag, { backgroundColor: active ? colors.primary : colors.surfaceSubtle, borderColor: active ? colors.primary : colors.border }]}
                      >
                        <Text style={[styles.sheetTagText, { color: active ? '#ffffff' : colors.text }]}>
                          {value === 'all' ? 'ทุกแนว' : value}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
              <Pressable accessibilityRole="button" disabled={saving} onPress={closeSheet} style={styles.sheetAction}><Text style={[styles.actionText, { color: colors.textMuted }]}>ยกเลิก</Text></Pressable>
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 16, paddingVertical: 10 },
  headerInner: { width: '100%', maxWidth: 688, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  appTitle: { fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  appSubtitle: { fontSize: 13 },
  themeButton: { minWidth: 40, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  list: { width: '100%', maxWidth: 720, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 32 },
  listHeader: { gap: 12, paddingBottom: 14 },
  row: { justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  continueCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 1, padding: 12 },
  continueCover: { width: 48, height: 68, borderRadius: 8 },
  continueInfo: { flex: 1, gap: 4 },
  continueTitle: { fontSize: 14, fontWeight: '700', lineHeight: 19 },
  continueTrack: { height: 3, borderRadius: 2, overflow: 'hidden', marginTop: 2 },
  continueFill: { height: '100%', borderRadius: 2 },
  continuePill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20 },
  continuePillText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },
  toolbarRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingLeft: 12, paddingRight: 6, gap: 8, minHeight: 44 },
  searchInput: { flex: 1, minWidth: 0, paddingVertical: 10, fontSize: 14 },
  clearBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  toolIconBtn: { width: 44, height: 44, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tabsTrack: { flexDirection: 'row', borderRadius: 12, padding: 3, gap: 3 },
  tabPill: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 9, paddingHorizontal: 6, borderRadius: 9, minHeight: 40 },
  tabText: { fontSize: 13, fontWeight: '700' },
  tabCountText: { fontSize: 11, fontWeight: '600', opacity: 0.8 },
  activeChipsRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  activeTagChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14 },
  activeTagText: { fontSize: 12, fontWeight: '600' },
  small: { fontSize: 12, lineHeight: 17 },
  flex: { flex: 1 },
  book: { width: '48%', borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  coverWrap: { width: '100%', aspectRatio: 2 / 3, position: 'relative' },
  cover: { width: '100%', height: '100%' },
  coverDimmed: { opacity: 0.72 },
  coverBadge: { position: 'absolute', bottom: 8, left: 8, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  coverBadgeText: { color: '#ffffff', fontSize: 11, fontWeight: '700' },
  bookInfo: { paddingHorizontal: 10, paddingTop: 10, paddingBottom: 4 },
  bookTitle: { fontSize: 14, lineHeight: 20, minHeight: 40, fontWeight: '700' },
  bookFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 10, paddingRight: 4, paddingBottom: 8, gap: 4 },
  bookMetaCol: { flex: 1, minWidth: 0, gap: 1 },
  bookStatus: { fontSize: 11.5, fontWeight: '600', lineHeight: 16 },
  bookPrimaryTag: { fontSize: 11, lineHeight: 15, opacity: 0.85 },
  bookMenuBtn: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17 },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
  sheet: { maxHeight: '80%', width: '100%', maxWidth: 720, alignSelf: 'center', borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, paddingTop: 10 },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 4 },
  sheetContent: { padding: 20, paddingTop: 10, gap: 10 },
  sheetTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 4 },
  sheetTag: { minHeight: 40, borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, justifyContent: 'center' },
  sheetTagText: { fontSize: 13, fontWeight: '500' },
  sheetTitle: { fontSize: 17, fontWeight: '700', marginBottom: 6 },
  sheetAction: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 },
  actionText: { fontSize: 15, flexShrink: 1, fontWeight: '500' },
});
