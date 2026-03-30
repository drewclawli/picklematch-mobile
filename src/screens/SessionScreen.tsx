import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Text } from 'react-native-paper';

import { useGame } from '../context/GameContext';
import { gradients, theme } from '../theme';
import type { RootStackParamList, SessionTab } from '../types';
import { CourtsScreen } from './CourtsScreen';
import { PlayersScreen } from './PlayersScreen';
import { SetupScreen } from './SetupScreen';
import { WrapScreen } from './WrapScreen';

const TABS: Array<{ key: SessionTab; icon: string }> = [
  { key: 'Setup', icon: 'tune-variant' },
  { key: 'Players', icon: 'account-group-outline' },
  { key: 'Courts', icon: 'tennis-ball' },
  { key: 'Wrap', icon: 'trophy-outline' },
];

export function SessionScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Session'>) {
  const [activeTab, setActiveTab] = useState<SessionTab>('Setup');
  const { joinGame } = useGame();

  useEffect(() => {
    if (route.params?.code) {
      void joinGame(route.params.code);
      setActiveTab('Players');
    }
  }, [joinGame, route.params?.code]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.content}>
          {activeTab === 'Setup' ? <SetupScreen navigation={{ navigate: setActiveTab }} route={{} as any} /> : null}
          {activeTab === 'Players' ? <PlayersScreen navigation={{ navigate: setActiveTab }} /> : null}
          {activeTab === 'Courts' ? <CourtsScreen /> : null}
          {activeTab === 'Wrap' ? <WrapScreen /> : null}
        </View>

        <View style={styles.tabBarShell}>
          <View style={styles.tabBar}>
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <TouchableOpacity key={tab.key} style={styles.tabButton} onPress={() => setActiveTab(tab.key)}>
                  {active ? (
                    <LinearGradient colors={gradients.accent} style={styles.tabActiveBg}>
                      <MaterialCommunityIcons name={tab.icon} size={18} color="#04110a" />
                      <Text style={styles.tabActiveText}>{tab.key}</Text>
                    </LinearGradient>
                  ) : (
                    <View style={styles.tabInactiveBg}>
                      <MaterialCommunityIcons name={tab.icon} size={18} color="rgba(255,255,255,0.45)" />
                      <Text style={styles.tabInactiveText}>{tab.key}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { flex: 1 },
  tabBarShell: { paddingHorizontal: theme.spacing.lg, paddingBottom: theme.spacing.md, paddingTop: theme.spacing.xs },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(15,23,42,0.92)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 8,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 14 },
    elevation: 18,
  },
  tabButton: { flex: 1 },
  tabActiveBg: { minHeight: 54, borderRadius: 22, alignItems: 'center', justifyContent: 'center', gap: 4 },
  tabInactiveBg: { minHeight: 54, borderRadius: 22, alignItems: 'center', justifyContent: 'center', gap: 4 },
  tabActiveText: { color: '#04110a', fontWeight: '900', fontSize: 12 },
  tabInactiveText: { color: 'rgba(255,255,255,0.45)', fontWeight: '700', fontSize: 12 },
});
