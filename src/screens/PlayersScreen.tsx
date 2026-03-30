import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Surface, Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { gradients, theme } from '../theme';

const parseNames = (value: string) => value.split(/[\n,]+/).map((entry) => entry.trim()).filter(Boolean);
const MIN_PLAYERS = 4;

export function PlayersScreen({ navigation }: any) {
  const { width } = useWindowDimensions();
  const isTablet = width >= 920;
  const { gameCode, players, gameConfig, matches, addPlayer, addPlayersBatch, removePlayer, togglePair, startOrUpdateSession } = useGame();
  const [quickName, setQuickName] = useState('');
  const [batchNames, setBatchNames] = useState('');
  const batchPreview = useMemo(() => parseNames(batchNames), [batchNames]);
  const pairsCount = gameConfig.teammatePairs.length;
  const ready = players.length >= MIN_PLAYERS;

  const partnerLookup = useMemo(() => {
    const lookup = new Map<string, string>();
    gameConfig.teammatePairs.forEach((pair) => {
      lookup.set(pair.player1, pair.player2);
      lookup.set(pair.player2, pair.player1);
    });
    return lookup;
  }, [gameConfig.teammatePairs]);

  const handleAdd = async () => {
    const result = await addPlayer(quickName);
    if (!result.ok) {
      Alert.alert('Could not add player', result.error ?? 'Please try another name.');
      return;
    }
    setQuickName('');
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
      <View style={styles.headerCard}>
        {[
          { label: 'Code', value: gameCode || '— — — — — —' },
          { label: 'Roster', value: String(players.length) },
          { label: 'Pairs', value: String(pairsCount) },
          { label: 'Ready', value: ready ? 'Yes' : 'Need more' },
        ].map((stat) => (
          <Surface key={stat.label} style={styles.statCard} elevation={0}>
            <Text style={styles.statLabel}>{stat.label}</Text>
            <Text style={styles.statValue}>{stat.value}</Text>
          </Surface>
        ))}
      </View>

      <View style={[styles.grid, isTablet && styles.gridTablet]}>
        <View style={styles.leftCol}>
          <Surface style={styles.panel} elevation={0}>
            <Text style={styles.panelTitle}>Quick add</Text>
            <View style={styles.quickAddRow}>
              <View style={styles.inputShell}>
                <MaterialCommunityIcons name="account-plus-outline" size={18} color={theme.colors.textMuted} />
                <TextInput value={quickName} onChangeText={setQuickName} placeholder="Add player" placeholderTextColor={theme.colors.textMuted} style={styles.input} onSubmitEditing={() => void handleAdd()} />
              </View>
              <TouchableOpacity style={styles.iconButton} onPress={() => void handleAdd()}>
                <MaterialCommunityIcons name="plus" size={18} color="#04110a" />
              </TouchableOpacity>
            </View>
          </Surface>

          <Surface style={styles.panel} elevation={0}>
            <Text style={styles.panelTitle}>Batch add</Text>
            <View style={styles.textAreaShell}>
              <TextInput
                value={batchNames}
                onChangeText={setBatchNames}
                placeholder="Maya\nTheo\nJules"
                placeholderTextColor={theme.colors.textMuted}
                multiline
                textAlignVertical="top"
                style={styles.textArea}
              />
            </View>
            <TouchableOpacity style={styles.secondaryButton} onPress={() => void handleBatchAdd()}>
              <Text style={styles.secondaryButtonText}>Add batch</Text>
            </TouchableOpacity>
          </Surface>

          <Surface style={styles.panel} elevation={0}>
            <Text style={styles.panelTitle}>Schedule pulse</Text>
            <View style={styles.infoRow}><Text style={styles.infoLabel}>Minimum</Text><Text style={styles.infoValue}>{MIN_PLAYERS}</Text></View>
            <View style={styles.infoRow}><Text style={styles.infoLabel}>Now</Text><Text style={styles.infoValue}>{players.length}</Text></View>
            <View style={styles.infoRow}><Text style={styles.infoLabel}>Generate</Text><Text style={styles.infoValue}>{matches.length > 0 ? 'Refresh' : 'Ready'}</Text></View>
            <TouchableOpacity activeOpacity={0.94} onPress={() => void startOrUpdateSession().then(() => navigation.navigate('Courts'))} disabled={!ready}>
              <LinearGradient colors={ready ? gradients.accent : ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.08)']} style={[styles.ctaButton, !ready && styles.ctaButtonDisabled]}>
                <Text style={[styles.ctaText, !ready && styles.ctaTextDisabled]}>{matches.length > 0 ? 'Update session' : 'Start session'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Surface>
        </View>

        <View style={styles.rightCol}>
          <Text style={styles.sectionTitle}>Roster</Text>
          <View style={styles.playerList}>
            {players.map((player) => {
              const partner = partnerLookup.get(player);
              return (
                <Surface key={player} style={styles.playerCard} elevation={0}>
                  <View style={styles.playerCardHeader}>
                    <View>
                      <Text style={styles.playerName}>{player}</Text>
                      {partner ? <Text style={styles.partnerBadge}>Partner: {partner}</Text> : <Text style={styles.partnerPlaceholder}>Open pairing slot</Text>}
                    </View>
                    <TouchableOpacity onPress={() => void removePlayer(player)} style={styles.removeCircle}>
                      <MaterialCommunityIcons name="close" size={18} color={theme.colors.text} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.playerActions}>
                    <TouchableOpacity style={styles.inlineButton} onPress={() => void togglePair(player)}>
                      <MaterialCommunityIcons name={partner ? 'link-off' : 'link-variant'} size={16} color={theme.colors.text} />
                      <Text style={styles.inlineButtonText}>{partner ? 'Unpair' : 'Pair / auto-pair'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.inlineButton} onPress={() => void removePlayer(player)}>
                      <MaterialCommunityIcons name="trash-can-outline" size={16} color={theme.colors.text} />
                      <Text style={styles.inlineButtonText}>Remove</Text>
                    </TouchableOpacity>
                  </View>
                </Surface>
              );
            })}
            {players.length === 0 ? (
              <Surface style={styles.emptyCard} elevation={0}>
                <MaterialCommunityIcons name="account-group-outline" size={22} color={theme.colors.textMuted} />
                <Text style={styles.emptyTitle}>No players yet</Text>
                <Text style={styles.emptyBody}>Add a few names and the mobile scheduler can build the night.</Text>
              </Surface>
            ) : null}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.lg, gap: theme.spacing.lg },
  headerCard: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  statCard: { flexGrow: 1, minWidth: 150, borderRadius: theme.radius.md, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.outline, padding: 16 },
  statLabel: { color: theme.colors.textMuted, textTransform: 'uppercase', letterSpacing: 1.8, fontSize: 11 },
  statValue: { color: theme.colors.text, fontSize: 22, fontWeight: '900', marginTop: 8 },
  grid: { gap: theme.spacing.lg },
  gridTablet: { flexDirection: 'row', alignItems: 'flex-start' },
  leftCol: { flex: 0.92, gap: theme.spacing.md },
  rightCol: { flex: 1.08, gap: theme.spacing.sm },
  panel: { borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.outline, padding: theme.spacing.lg, gap: theme.spacing.md },
  panelTitle: { color: theme.colors.text, fontSize: 18, fontWeight: '800' },
  quickAddRow: { flexDirection: 'row', gap: theme.spacing.sm, alignItems: 'center' },
  inputShell: { flex: 1, minHeight: 52, borderRadius: theme.radius.pill, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)', paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  input: { flex: 1, color: theme.colors.text, fontSize: 16, paddingVertical: 0 },
  iconButton: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.lime },
  textAreaShell: { minHeight: 130, borderRadius: theme.radius.md, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)', padding: 14 },
  textArea: { flex: 1, color: theme.colors.text, fontSize: 15, minHeight: 100 },
  secondaryButton: { alignSelf: 'flex-start', borderRadius: theme.radius.pill, paddingHorizontal: 18, paddingVertical: 11, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  secondaryButtonText: { color: theme.colors.text, fontWeight: '700' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { color: theme.colors.textSecondary, fontSize: 14 },
  infoValue: { color: theme.colors.text, fontWeight: '800' },
  ctaButton: { marginTop: theme.spacing.sm, minHeight: 54, borderRadius: theme.radius.pill, alignItems: 'center', justifyContent: 'center' },
  ctaButtonDisabled: { opacity: 0.5 },
  ctaText: { color: '#04110a', fontWeight: '900', fontSize: 16 },
  ctaTextDisabled: { color: theme.colors.textSecondary },
  sectionTitle: { color: theme.colors.text, fontSize: 24, fontWeight: '900', marginBottom: 4 },
  playerList: { gap: theme.spacing.sm },
  playerCard: { borderRadius: theme.radius.md, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.outline, padding: 16, gap: 14 },
  playerCardHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.sm },
  playerName: { color: theme.colors.text, fontSize: 18, fontWeight: '800' },
  partnerBadge: { marginTop: 6, color: theme.colors.lime, fontWeight: '700' },
  partnerPlaceholder: { marginTop: 6, color: theme.colors.textSecondary },
  removeCircle: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.06)' },
  playerActions: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  inlineButton: { borderRadius: theme.radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)', backgroundColor: 'rgba(255,255,255,0.04)', paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  inlineButtonText: { color: theme.colors.text, fontWeight: '700' },
  emptyCard: { borderRadius: theme.radius.lg, borderWidth: 1, borderColor: theme.colors.outline, backgroundColor: theme.colors.surface, alignItems: 'center', padding: 28, gap: 10 },
  emptyTitle: { color: theme.colors.text, fontSize: 18, fontWeight: '800' },
  emptyBody: { color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 22 },
});
