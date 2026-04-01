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

const TABS: Array<{ key: SessionTab; icon: string }> = [
  { key: 'Setup', icon: 'cog-outline' },
  { key: 'Players', icon: 'account-group-outline' },
  { key: 'Courts', icon: 'table-tennis' },
  { key: 'Wrap', icon: 'chart-box-outline' },
];

export function SessionScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'Session'>) {
  const [activeTab, setActiveTab] = useState<SessionTab>('Setup');
  const { joinGame } = useGame();

  const goBack = () => {
    navigation.goBack();
  };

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
          {activeTab === 'Setup' ? <SetupScreen navigation={{ navigate: setActiveTab }} goBack={goBack} /> : null}
          {activeTab === 'Players' ? <PlayersScreen navigation={{ navigate: setActiveTab }} goBack={goBack} /> : null}
          {activeTab === 'Courts' ? <CourtsScreen /> : null}
          {activeTab === 'Wrap' ? <WrapScreen navigation={{ navigate: setActiveTab }} /> : null}
        </View>

        <View style={styles.tabBarWrap}>
          <View style={styles.tabBar}>
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <TouchableOpacity key={tab.key} style={styles.tabButton} onPress={() => setActiveTab(tab.key)}>
                  <View style={[styles.tabInner, active && styles.tabInnerActive]}>
                    <MaterialCommunityIcons
                      name={tab.icon}
                      size={18}
                      color={active ? theme.colors.black : theme.colors.textMuted}
                    />
                    <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.key}</Text>
                  </View>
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
  tabBarWrap: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: theme.colors.background,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: theme.radius.xl,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  tabButton: { flex: 1 },
  tabInner: {
    minHeight: 52,
    borderRadius: 17.6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabInnerActive: {
    backgroundColor: theme.colors.accent,
  },
  tabText: { color: theme.colors.textMuted, fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: theme.colors.black, fontWeight: '900' },
});
