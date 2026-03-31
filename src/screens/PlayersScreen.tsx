import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { gradients, theme } from '../theme';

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

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Who&apos;s playing today?</Text>
      <Text style={styles.subtitle}>Build the roster, lock teammate pairs, then launch the session.</Text>

      <Surface style={styles.card} elevation={0}>
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={18} color={theme.colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search players..."
            placeholderTextColor={theme.colors.textMuted}
            style={styles.searchInput}
          />
          <TouchableOpacity style={styles.searchButton}>
            <Text style={styles.searchButtonText}>Find</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.clearButton} onPress={() => setSearch('')}>
            <MaterialCommunityIcons name="close" size={18} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
      </Surface>

      <Surface style={styles.card} elevation={0}>
        <Text style={styles.sectionLabel}>Quick add</Text>
        <View style={styles.quickGrid}>
          {QUICK_NAMES.map((name) => {
            const exists = players.includes(name);
            return (
              <View key={name} style={[styles.quickChip, exists && styles.quickChipActive]}>
                <TouchableOpacity style={styles.quickNameButton} onPress={() => void (exists ? removePlayer(name) : handleAdd(name))}>
                  <Text style={[styles.quickChipText, exists && styles.quickChipTextActive]}>{name}</Text>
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
        <Text style={styles.sectionLabel}>Add more players</Text>
        <View style={styles.inputWrap}>
          <TextInput
            value={quickName}
            onChangeText={setQuickName}
            onSubmitEditing={() => void handleAdd(quickName)}
            placeholder="Type a name and press Enter"
            placeholderTextColor={theme.colors.textMuted}
            style={styles.textInput}
          />
        </View>

        <Text style={styles.helperLabel}>or paste multiple names (comma or newline separated)</Text>
        <View style={styles.bulkWrap}>
          <TextInput
            value={batchNames}
            onChangeText={setBatchNames}
            placeholder={'Andrew\n小明\nIris'}
            placeholderTextColor={theme.colors.textMuted}
            multiline
            textAlignVertical="top"
            style={styles.bulkInput}
          />
        </View>

        <TouchableOpacity style={styles.pairsButton} onPress={() => filteredPlayers.forEach((player) => void togglePair(player))}>
          <Text style={styles.pairsButtonText}>Create teammate pairs</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondarySmallButton} onPress={() => void handleBatchAdd()}>
          <Text style={styles.secondarySmallButtonText}>Add pasted names</Text>
        </TouchableOpacity>
      </Surface>

      <Surface style={styles.card} elevation={0}>
        <View style={styles.rosterHeader}>
          <Text style={styles.sectionLabel}>Roster</Text>
          <Text style={styles.rosterMeta}>{filteredPlayers.length} shown · {players.length} total</Text>
        </View>
        <View style={styles.rosterList}>
          {filteredPlayers.map((player) => {
            const partner = partnerLookup.get(player);
            return (
              <View key={player} style={styles.playerRow}>
                <View style={styles.playerCopy}>
                  <Text style={styles.playerName}>{player}</Text>
                  <Text style={styles.playerMeta}>
                    {partner ? `Paired with ${partner}` : 'No teammate pair yet'}
                  </Text>
                </View>
                <View style={styles.playerActions}>
                  <TouchableOpacity style={styles.inlineButton} onPress={() => void togglePair(player)}>
                    <Text style={styles.inlineButtonText}>{partner ? 'Unpair' : 'Pair'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.inlineDanger} onPress={() => void removePlayer(player)}>
                    <Text style={styles.inlineDangerText}>✕</Text>
                  </TouchableOpacity>
                </View>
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
          <Text style={styles.secondaryButtonText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.92}
          disabled={!ready}
          onPress={() => void startOrUpdateSession().then(() => navigation.navigate('Courts'))}
          style={!ready ? styles.disabledWrap : undefined}
        >
          <LinearGradient colors={gradients.accent} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Start the games! 🏓</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.md, paddingBottom: theme.spacing.xxl, gap: theme.spacing.md },
  title: { color: theme.colors.text, fontSize: 30, lineHeight: 34, fontWeight: '900' },
  subtitle: { color: theme.colors.textSecondary, fontSize: 15, lineHeight: 22 },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  searchBar: {
    minHeight: 50,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surfaceSoft,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, color: theme.colors.text, fontSize: 15, paddingVertical: 0 },
  searchButton: {
    minHeight: 34,
    paddingHorizontal: 14,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.accentBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonText: { color: theme.colors.accent, fontSize: 13, fontWeight: '800' },
  clearButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  sectionLabel: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.8,
  },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  quickChip: {
    width: '31%',
    minWidth: 104,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surfaceSoft,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  quickChipActive: {
    borderColor: theme.colors.accent,
    backgroundColor: theme.colors.accentBg,
  },
  quickNameButton: { flex: 1 },
  quickChipText: { color: theme.colors.text, fontSize: 14, fontWeight: '800' },
  quickChipTextActive: { color: theme.colors.accent },
  quickRemove: {
    marginLeft: 8,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickRemoveText: { color: theme.colors.textSecondary, fontSize: 12, fontWeight: '900' },
  inputWrap: {
    minHeight: 50,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surfaceSoft,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  textInput: { color: theme.colors.text, fontSize: 15, paddingVertical: 0 },
  helperLabel: { color: theme.colors.textSecondary, fontSize: 13 },
  bulkWrap: {
    minHeight: 120,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surfaceSoft,
    padding: 14,
  },
  bulkInput: { minHeight: 90, color: theme.colors.text, fontSize: 15 },
  pairsButton: {
    minHeight: 46,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.accentBg,
  },
  pairsButtonText: { color: theme.colors.accent, fontWeight: '900', fontSize: 14 },
  secondarySmallButton: {
    alignSelf: 'flex-start',
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceSoft,
  },
  secondarySmallButtonText: { color: theme.colors.text, fontWeight: '800' },
  rosterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rosterMeta: { color: theme.colors.textMuted, fontSize: 12 },
  rosterList: { gap: theme.spacing.sm },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surfaceSoft,
    padding: 14,
  },
  playerCopy: { flex: 1 },
  playerName: { color: theme.colors.text, fontSize: 16, fontWeight: '800' },
  playerMeta: { color: theme.colors.textSecondary, marginTop: 4, fontSize: 13 },
  playerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  inlineButton: {
    minHeight: 34,
    paddingHorizontal: 12,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineButtonText: { color: theme.colors.text, fontSize: 13, fontWeight: '800' },
  inlineDanger: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  inlineDangerText: { color: theme.colors.textSecondary, fontSize: 13, fontWeight: '900' },
  emptyText: { color: theme.colors.textSecondary, fontSize: 14, lineHeight: 20 },
  footerRow: { flexDirection: 'row', gap: theme.spacing.sm },
  secondaryButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surface,
  },
  secondaryButtonText: { color: theme.colors.text, fontSize: 15, fontWeight: '800' },
  primaryButton: {
    minHeight: 52,
    paddingHorizontal: 18,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: { color: theme.colors.black, fontSize: 15, fontWeight: '900' },
  disabledWrap: { opacity: 0.45 },
});
