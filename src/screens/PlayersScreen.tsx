import React, { useMemo, useRef, useState } from 'react';
import { Alert, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { theme } from '../theme';

const parseNames = (value: string) =>
  value
    .split(/[\n,]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);

const QUICK_NAMES = ['Andrew', '小明', 'Iris', 'Maya', '阿華', 'Christine', 'Cleo', 'Theo'] as const;
const MIN_PLAYERS = 4;

type PlayersScreenProps = {
  navigation: { navigate: (tab: 'Setup' | 'Courts') => void };
  goBack: () => void;
};

export function PlayersScreen({ navigation, goBack }: PlayersScreenProps) {
  const {
    players,
    gameConfig,
    addPlayer,
    addPlayersBatch,
    removePlayer,
    togglePair,
    startOrUpdateSession,
  } = useGame();
  const [search, setSearch] = useState('');
  const [quickName, setQuickName] = useState('');
  const [batchNames, setBatchNames] = useState('');

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return players;
    return players.filter((player) => player.toLowerCase().includes(q));
  }, [players, search]);

  const partnerLookup = useMemo(() => {
    const lookup = new Map<string, string>();
    gameConfig.teammatePairs.forEach((pair) => {
      lookup.set(pair.player1, pair.player2);
      lookup.set(pair.player2, pair.player1);
    });
    return lookup;
  }, [gameConfig.teammatePairs]);

  const batchPreview = useMemo(() => parseNames(batchNames), [batchNames]);
  const ready = players.length >= MIN_PLAYERS;

  const handleAdd = async (name: string) => {
    const result = await addPlayer(name);
    if (!result.ok) {
      Alert.alert('Could not add player', result.error ?? 'Please try another name.');
      return;
    }
    if (name === quickName) setQuickName('');
  };

  const handleBatchAdd = async () => {
    const result = await addPlayersBatch(batchPreview);
    if (result.added.length === 0) {
      Alert.alert('No new players added', 'The batch was empty, invalid, or already in the roster.');
      return;
    }
    setBatchNames('');
  };

  const handleCreatePairs = async () => {
    for (const player of filteredPlayers) {
      // eslint-disable-next-line no-await-in-loop
      await togglePair(player);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
      <Text style={styles.title}>Who&apos;s playing today?</Text>

      <Surface style={styles.card} elevation={0}>
        <View style={styles.searchBar}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search players..."
            placeholderTextColor={theme.colors.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
            blurOnSubmit
          />
          <TouchableOpacity style={styles.searchButton}>
            <Text style={styles.searchButtonText}>Find</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.clearButton} onPress={() => setSearch('')}>
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
      </Surface>

      <Surface style={styles.card} elevation={0}>
        <Text style={styles.sectionTitle}>Quick Add</Text>
        <View style={styles.quickGrid}>
          {QUICK_NAMES.map((name) => {
            const exists = players.includes(name);
            return (
              <View key={name} style={[styles.quickChip, exists && styles.quickChipActive]}>
                <TouchableOpacity style={styles.quickChipButton} onPress={() => void (exists ? removePlayer(name) : handleAdd(name))}>
                  <Text style={[styles.quickChipText, exists && styles.quickChipTextActive]} numberOfLines={1}>
                    {name}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => void removePlayer(name)} style={styles.quickRemove}>
                  <Text style={styles.quickRemoveText}>✕</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </Surface>

      <Surface style={styles.card} elevation={0}>
        <Text style={styles.sectionTitle}>Add more players</Text>
        <View style={styles.inputWrap}>
          <TextInput
            value={quickName}
            onChangeText={setQuickName}
            onSubmitEditing={() => void handleAdd(quickName)}
            placeholder="Type a player name"
            placeholderTextColor={theme.colors.textMuted}
            style={styles.textInput}
            returnKeyType="done"
            blurOnSubmit
          />
        </View>

        <Text style={styles.bulkLabel}>Bulk paste</Text>
        <View style={styles.bulkWrap}>
          <TextInput
            value={batchNames}
            onChangeText={setBatchNames}
            placeholder={'Andrew\n小明\nIris'}
            placeholderTextColor={theme.colors.textMuted}
            multiline
            textAlignVertical="top"
            style={styles.bulkInput}
            returnKeyType="done"
            blurOnSubmit
          />
        </View>

        <View style={styles.actionStack}>
          <TouchableOpacity style={styles.secondaryActionButton} onPress={() => void handleBatchAdd()}>
            <Text style={styles.secondaryActionButtonText}>Add pasted names</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.pairButton} onPress={() => void handleCreatePairs()}>
            <Text style={styles.pairButtonText}>Create teammate pairs</Text>
          </TouchableOpacity>
        </View>
      </Surface>

      <Surface style={styles.card} elevation={0}>
        <View style={styles.rosterHeader}>
          <Text style={styles.sectionTitle}>Roster</Text>
          <Text style={styles.rosterMeta}>{filteredPlayers.length} shown · {players.length} total</Text>
        </View>
        <View style={styles.rosterGrid}>
          {filteredPlayers.map((player) => {
            const partner = partnerLookup.get(player);
            return (
              <View key={player} style={styles.rosterChip}>
                <View style={styles.rosterChipMain}>
                  <Text style={styles.rosterChipText} numberOfLines={1}>{player}</Text>
                  {partner ? <Text style={styles.rosterChipMeta} numberOfLines={1}>with {partner}</Text> : null}
                </View>
                <TouchableOpacity style={styles.rosterChipRemove} onPress={() => void removePlayer(player)}>
                  <Text style={styles.rosterChipRemoveText}>✕</Text>
                </TouchableOpacity>
              </View>
            );
          })}
          {filteredPlayers.length === 0 ? (
            <Text style={styles.emptyText}>No matching players yet.</Text>
          ) : null}
        </View>
      </Surface>

      <View style={styles.footerRow}>
        <TouchableOpacity style={styles.secondaryButton} onPress={goBack}>
          <Text style={styles.secondaryButtonText}>Back to setup</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.92}
          disabled={!ready}
          onPress={() => void startOrUpdateSession().then(() => navigation.navigate('Courts'))}
        >
          <LinearGradient colors={['#a3e635', '#34d399']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[styles.primaryButton, !ready && styles.disabledButton]}>
            <Text style={styles.primaryButtonText}>Start the games! 🏓</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl, gap: theme.spacing.md },
  title: { color: theme.colors.text, fontSize: 28, lineHeight: 32, fontWeight: '900' },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.xl,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  searchBar: {
    minHeight: 52,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.subtleBg,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, color: theme.colors.text, fontSize: 15, paddingHorizontal: 10, paddingVertical: 0 },
  searchButton: {
    minHeight: 38,
    paddingHorizontal: 16,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.subtleBg,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonText: { color: theme.colors.text, fontSize: 13, fontWeight: '800' },
  clearButton: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.subtleBg,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  clearButtonText: { color: theme.colors.text, fontSize: 14, fontWeight: '900' },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: theme.spacing.sm,
  },
  quickChip: {
    width: '31%',
    minHeight: 52,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.subtleBg,
    paddingLeft: 14,
    paddingRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickChipActive: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  quickChipButton: { flex: 1 },
  quickChipText: { color: theme.colors.text, fontSize: 13, fontWeight: '800' },
  quickChipTextActive: { color: theme.colors.black },
  quickRemove: {
    width: 22,
    height: 22,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickRemoveText: { color: theme.colors.textSecondary, fontSize: 11, fontWeight: '900' },
  inputWrap: {
    minHeight: 50,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.subtleBg,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  textInput: { color: theme.colors.text, fontSize: 15, paddingVertical: 0 },
  bulkLabel: { color: theme.colors.textSecondary, fontSize: 14, fontWeight: '700' },
  bulkWrap: {
    minHeight: 130,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.subtleBg,
    padding: 14,
  },
  bulkInput: { minHeight: 100, color: theme.colors.text, fontSize: 15 },
  actionStack: { gap: theme.spacing.sm },
  secondaryActionButton: {
    minHeight: 46,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.subtleBg,
  },
  secondaryActionButtonText: { color: theme.colors.text, fontWeight: '800', fontSize: 14 },
  pairButton: {
    minHeight: 46,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.subtleBg,
  },
  pairButtonText: { color: theme.colors.text, fontWeight: '800', fontSize: 14 },
  rosterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rosterMeta: { color: theme.colors.textMuted, fontSize: 12 },
  rosterGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: theme.spacing.sm,
  },
  rosterChip: {
    width: '31%',
    minHeight: 58,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.subtleBg,
    paddingLeft: 14,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rosterChipMain: { flex: 1 },
  rosterChipText: { color: theme.colors.text, fontSize: 13, fontWeight: '800' },
  rosterChipMeta: { color: theme.colors.textMuted, fontSize: 10, marginTop: 2 },
  rosterChipRemove: {
    width: 24,
    height: 24,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rosterChipRemoveText: { color: theme.colors.textSecondary, fontSize: 12, fontWeight: '900' },
  emptyText: { color: theme.colors.textSecondary, fontSize: 14, lineHeight: 20, width: '100%' },
  footerRow: { flexDirection: 'row', gap: theme.spacing.sm },
  secondaryButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.subtleBg,
  },
  secondaryButtonText: { color: theme.colors.text, fontSize: 15, fontWeight: '800' },
  primaryButton: {
    minHeight: 52,
    paddingHorizontal: 18,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accent,
  },
  primaryButtonText: { color: theme.colors.black, fontSize: 15, fontWeight: '900' },
  disabledButton: { opacity: 0.45 },
});
