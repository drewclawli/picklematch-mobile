import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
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
              const content = (
                <>
                  <MaterialCommunityIcons
                    name={tab.icon}
                    size={18}
                    color={active ? theme.colors.black : 'rgba(255,255,255,0.45)'}
                  />
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.key}</Text>
                </>
              );

              return (
                <TouchableOpacity key={tab.key} style={styles.tabButton} onPress={() => setActiveTab(tab.key)} activeOpacity={0.92}>
                  {active ? (
                    <LinearGradient
                      colors={['#a3e635', '#34d399']}
                      start={{ x: 0, y: 0.5 }}
                      end={{ x: 1, y: 0.5 }}
                      style={[styles.tabInner, styles.tabInnerActive]}
                    >
                      {content}
                    </LinearGradient>
                  ) : (
                    <View style={styles.tabInner}>{content}</View>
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
  tabBarWrap: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: theme.colors.background,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(2,6,23,0.92)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: 28,
    padding: 8,
  },
  tabButton: { flex: 1 },
  tabInner: {
    minHeight: 48,
    borderRadius: 17.6,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabInnerActive: {
    shadowColor: 'rgba(132,204,22,0.35)',
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  tabText: { color: 'rgba(255,255,255,0.45)', fontSize: 11, fontWeight: '600' },
  tabTextActive: { color: '#020617' },
});
