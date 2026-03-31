import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { theme } from '../theme';
import type { RootStackParamList, SessionTab } from '../types';
import { CourtsScreen } from './CourtsScreen';
import { PlayersScreen } from './PlayersScreen';
import { SetupScreen } from './SetupScreen';
import { WrapScreen } from './WrapScreen';

const TABS: Array<{ key: SessionTab; icon: string; iconText: string }> = [
  { key: 'Setup', icon: 'cog-outline', iconText: '⚙️' },
  { key: 'Players', icon: 'account-group-outline', iconText: '👥' },
  { key: 'Courts', icon: 'table-tennis', iconText: '🏓' },
  { key: 'Wrap', icon: 'chart-box-outline', iconText: '📊' },
];

export function SessionScreen({ route }: NativeStackScreenProps<RootStackParamList, 'Session'>) {
  const [activeTab, setActiveTab] = useState<SessionTab>('Setup');
  const { joinGame } = useGame();

  useEffect(() => {
    if (route.params?.code) {
      void joinGame(route.params.code);
      setActiveTab('Players');
    }
  }, [joinGame, route.params?.code]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.content}>
          {activeTab === 'Setup' ? <SetupScreen navigation={{ navigate: setActiveTab }} /> : null}
          {activeTab === 'Players' ? <PlayersScreen navigation={{ navigate: setActiveTab }} /> : null}
          {activeTab === 'Courts' ? <CourtsScreen /> : null}
          {activeTab === 'Wrap' ? <WrapScreen navigation={{ navigate: setActiveTab }} /> : null}
        </View>

        <View style={styles.tabBar}>
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity key={tab.key} style={styles.tabButton} onPress={() => setActiveTab(tab.key)}>
                <View style={[styles.tabInner, active && styles.tabInnerActive]}>
                  <MaterialCommunityIcons
                    name={tab.icon}
                    size={18}
                    color={active ? theme.colors.accent : theme.colors.textMuted}
                  />
                  <Text style={[styles.tabEmoji, active && styles.tabEmojiActive]}>{tab.iconText}</Text>
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.key}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.outline,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 10,
  },
  tabButton: { flex: 1 },
  tabInner: {
    minHeight: 58,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabInnerActive: {
    backgroundColor: theme.colors.accentBg,
    borderWidth: 1,
    borderColor: theme.colors.accent,
  },
  tabEmoji: { fontSize: 14, opacity: 0.7 },
  tabEmojiActive: { opacity: 1 },
  tabText: { color: theme.colors.textMuted, fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: theme.colors.accent, fontWeight: '900' },
});
