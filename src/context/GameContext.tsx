import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';

import { supabase } from '../integrations/supabase/client';
import type { Json } from '../integrations/supabase/types';
import { computeCourtStatus } from '../lib/court-status';
import { generateSchedule, regenerateScheduleFromSlot, type CourtConfig, type Match as ScheduledMatch, type TeammatePair } from '../lib/scheduler';
import { validatePlayerName } from '../lib/validation';
import type { GameConfig, Match, PlayerStanding } from '../types';

const DEFAULT_CONFIG: GameConfig = {
  gameDuration: 10,
  totalTime: 60,
  courts: 2,
  courtConfigs: [
    { courtNumber: 1, type: 'doubles' },
    { courtNumber: 2, type: 'doubles' },
  ],
  teammatePairs: [],
};

const createEmptyScoreMap = () => new Map<string, { team1: number; team2: number }>();

const normalizeConfig = (config?: Partial<GameConfig> | null): GameConfig => {
  const courts = (config?.courts ?? DEFAULT_CONFIG.courts) as 1 | 2;
  const incomingCourtConfigs = config?.courtConfigs?.length ? config.courtConfigs : DEFAULT_CONFIG.courtConfigs;

  return {
    gameDuration: (config?.gameDuration ?? DEFAULT_CONFIG.gameDuration) as GameConfig['gameDuration'],
    totalTime: (config?.totalTime ?? DEFAULT_CONFIG.totalTime) as GameConfig['totalTime'],
    courts,
    teammatePairs: config?.teammatePairs ?? [],
    courtConfigs: Array.from({ length: courts }, (_, index) => incomingCourtConfigs[index] ?? {
      courtNumber: index + 1,
      type: 'doubles',
    }),
  };
};

const toScoreMap = (matches: Match[]) => {
  const scoreMap = createEmptyScoreMap();
  matches.forEach((match) => {
    if (match.score) scoreMap.set(match.id, match.score);
  });
  return scoreMap;
};

const hydrateMatches = (value: unknown): Match[] => {
  if (!Array.isArray(value)) return [];
  return value as Match[];
};

const getTeamPlayers = (match: Match) => [...match.team1, ...match.team2];

const computeStandings = (players: string[], matches: Match[], scoreMap: Map<string, { team1: number; team2: number }>): PlayerStanding[] => {
  const table = new Map<string, PlayerStanding>();

  players.forEach((player) => {
    table.set(player, {
      player,
      wins: 0,
      losses: 0,
      pointsFor: 0,
      pointsAgainst: 0,
      differential: 0,
      matchesPlayed: 0,
      winRate: 0,
    });
  });

  matches.forEach((match) => {
    const score = scoreMap.get(match.id);
    if (!score) return;

    const team1Won = score.team1 > score.team2;
    const team2Won = score.team2 > score.team1;

    match.team1.forEach((player) => {
      const row = table.get(player);
      if (!row) return;
      row.matchesPlayed += 1;
      row.pointsFor += score.team1;
      row.pointsAgainst += score.team2;
      row.differential = row.pointsFor - row.pointsAgainst;
      if (team1Won) row.wins += 1;
      if (team2Won) row.losses += 1;
    });

    match.team2.forEach((player) => {
      const row = table.get(player);
      if (!row) return;
      row.matchesPlayed += 1;
      row.pointsFor += score.team2;
      row.pointsAgainst += score.team1;
      row.differential = row.pointsFor - row.pointsAgainst;
      if (team2Won) row.wins += 1;
      if (team1Won) row.losses += 1;
    });
  });

  return Array.from(table.values())
    .map((row) => ({ ...row, winRate: row.matchesPlayed ? row.wins / row.matchesPlayed : 0 }))
    .sort((a, b) => b.winRate - a.winRate || b.wins - a.wins || b.differential - a.differential || b.pointsFor - a.pointsFor || a.player.localeCompare(b.player));
};

interface GameContextType {
  gameId: string | null;
  gameCode: string;
  gameConfig: GameConfig;
  players: string[];
  matches: Match[];
  matchScores: Map<string, { team1: number; team2: number }>;
  standings: PlayerStanding[];
  currentMatches: Map<number, Match>;
  nextMatches: Map<number, Match>;
  waitingPlayers: string[];
  isLive: boolean;
  isHydrating: boolean;
  lastError: string | null;
  createGame: (initial?: { players?: string[]; matches?: Match[]; config?: GameConfig }) => Promise<void>;
  joinGame: (code: string) => Promise<boolean>;
  updateConfig: (patch: Partial<GameConfig>) => Promise<void>;
  addPlayer: (name: string) => Promise<{ ok: boolean; error?: string }>;
  addPlayersBatch: (names: string[]) => Promise<{ added: string[]; skipped: string[] }>;
  removePlayer: (name: string) => Promise<void>;
  togglePair: (name: string) => Promise<void>;
  startOrUpdateSession: () => Promise<void>;
  setMatchScore: (matchId: string, score: { team1: number; team2: number }) => Promise<void>;
  subscribeToGame: (id: string) => Promise<void>;
  resetSession: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameId, setGameId] = useState<string | null>(null);
  const [gameCode, setGameCode] = useState('');
  const [gameConfig, setGameConfig] = useState<GameConfig>(DEFAULT_CONFIG);
  const [players, setPlayers] = useState<string[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [matchScores, setMatchScores] = useState<Map<string, { team1: number; team2: number }>>(createEmptyScoreMap);
  const [isHydrating, setIsHydrating] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);

  const applyRemoteGame = useCallback((row: { id: string; game_code: string; players: string[]; game_config: any; matches: any }) => {
    const nextMatches = hydrateMatches(row.matches);
    setGameId(row.id);
    setGameCode(row.game_code);
    setPlayers(row.players ?? []);
    setGameConfig(normalizeConfig(row.game_config as Partial<GameConfig>));
    setMatches(nextMatches);
    setMatchScores(toScoreMap(nextMatches));
  }, []);

  const persistGame = useCallback(async (overrides?: { players?: string[]; matches?: Match[]; config?: GameConfig }) => {
    if (!gameId) return;
    const nextPlayers = overrides?.players ?? players;
    const nextMatches = overrides?.matches ?? matches;
    const nextConfig = overrides?.config ?? gameConfig;

    const { error } = await supabase
      .from('games')
      .update({
        players: nextPlayers,
        matches: nextMatches as unknown as Json,
        game_config: nextConfig as unknown as Json,
        updated_at: new Date().toISOString(),
      })
      .eq('id', gameId);

    if (error) {
      setLastError(error.message);
      throw error;
    }
  }, [gameConfig, gameId, matches, players]);

  const subscribeToGame = useCallback(async (id: string) => {
    if (channelRef.current) {
      await supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    const channel = supabase
      .channel(`game:${id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'games',
        filter: `id=eq.${id}`,
      }, (payload) => {
        if (payload.new) {
          applyRemoteGame(payload.new as any);
        }
      })
      .subscribe();

    channelRef.current = channel;
  }, [applyRemoteGame]);

  useEffect(() => () => {
    if (channelRef.current) {
      void supabase.removeChannel(channelRef.current);
    }
  }, []);

  const createGame = useCallback(async (initial?: { players?: string[]; matches?: Match[]; config?: GameConfig }) => {
    setIsHydrating(true);
    setLastError(null);
    const seedMatches: Match[] = initial?.matches ?? [];
    const seedPlayers = initial?.players ?? players;
    const seedConfig = initial?.config ?? gameConfig;
    const { data: generatedCode, error: codeError } = await supabase.rpc('generate_game_code');
    if (codeError) {
      setIsHydrating(false);
      setLastError(codeError.message);
      throw codeError;
    }

    const { data, error } = await supabase
      .from('games')
.insert([{
        game_code: generatedCode,
        game_config: seedConfig as unknown as Json,
        players: seedPlayers,
        matches: seedMatches as unknown as Json,
      }])
      .select()
      .single();

    setIsHydrating(false);
    if (error || !data) {
      setLastError(error?.message ?? 'Unable to create game');
      throw error ?? new Error('Unable to create game');
    }

    applyRemoteGame(data);
    await subscribeToGame(data.id);
  }, [applyRemoteGame, gameConfig, players, subscribeToGame]);

  const joinGame = useCallback(async (code: string) => {
    setIsHydrating(true);
    setLastError(null);
    const cleanCode = code.trim().toUpperCase();
    const { data, error } = await supabase
      .from('games')
      .select('*')
      .eq('game_code', cleanCode)
      .single();
    setIsHydrating(false);

    if (error || !data) {
      setLastError(error?.message ?? 'Game not found');
      return false;
    }

    applyRemoteGame(data);
    await subscribeToGame(data.id);
    return true;
  }, [applyRemoteGame, subscribeToGame]);

  const updateConfig = useCallback(async (patch: Partial<GameConfig>) => {
    const nextConfig = normalizeConfig({ ...gameConfig, ...patch });
    setGameConfig(nextConfig);
    if (gameId) {
      await persistGame({ config: nextConfig });
    }
  }, [gameConfig, gameId, persistGame]);

  const addPlayer = useCallback(async (name: string) => {
    const trimmed = name.trim();
    const validation = validatePlayerName(trimmed);
    if (!validation.valid) return { ok: false, error: validation.error };
    if (players.some((entry) => entry.toLowerCase() === trimmed.toLowerCase())) {
      return { ok: false, error: 'Player already added' };
    }

    const nextPlayers = [...players, trimmed];
    setPlayers(nextPlayers);
    if (gameId) await persistGame({ players: nextPlayers });
    return { ok: true };
  }, [gameId, persistGame, players]);

  const addPlayersBatch = useCallback(async (names: string[]) => {
    const added: string[] = [];
    const skipped: string[] = [];
    const existing = new Set(players.map((player) => player.toLowerCase()));

    names.forEach((name) => {
      const trimmed = name.trim();
      const validation = validatePlayerName(trimmed);
      if (!trimmed || !validation.valid || existing.has(trimmed.toLowerCase())) {
        if (trimmed) skipped.push(trimmed);
        return;
      }
      existing.add(trimmed.toLowerCase());
      added.push(trimmed);
    });

    if (added.length > 0) {
      const nextPlayers = [...players, ...added];
      setPlayers(nextPlayers);
      if (gameId) await persistGame({ players: nextPlayers });
    }

    return { added, skipped };
  }, [gameId, persistGame, players]);

  const removePlayer = useCallback(async (name: string) => {
    const nextPlayers = players.filter((player) => player !== name);
    const nextPairs = gameConfig.teammatePairs.filter((pair) => pair.player1 !== name && pair.player2 !== name);
    const nextConfig = { ...gameConfig, teammatePairs: nextPairs };
    setPlayers(nextPlayers);
    setGameConfig(nextConfig);
    if (gameId) await persistGame({ players: nextPlayers, config: nextConfig });
  }, [gameConfig, gameId, persistGame, players]);

  const togglePair = useCallback(async (name: string) => {
    const existing = gameConfig.teammatePairs.find((pair) => pair.player1 === name || pair.player2 === name);
    let nextPairs: TeammatePair[];

    if (existing) {
      nextPairs = gameConfig.teammatePairs.filter((pair) => pair !== existing);
    } else {
      const availablePartner = players.find((player) => player !== name && !gameConfig.teammatePairs.some((pair) => pair.player1 === player || pair.player2 === player));
      if (!availablePartner) return;
      nextPairs = [...gameConfig.teammatePairs, { player1: name, player2: availablePartner }];
    }

    const nextConfig = { ...gameConfig, teammatePairs: nextPairs };
    setGameConfig(nextConfig);
    if (gameId) await persistGame({ config: nextConfig });
  }, [gameConfig, gameId, persistGame, players]);

  const startOrUpdateSession = useCallback(async () => {
    const nextMatches = matches.length === 0
      ? generateSchedule(players, gameConfig.gameDuration, gameConfig.totalTime, gameConfig.courts, undefined, gameConfig.teammatePairs, gameConfig.courtConfigs)
      : regenerateScheduleFromSlot(players, matches.filter((match) => matchScores.has(match.id)), 0, gameConfig.gameDuration, gameConfig.totalTime, gameConfig.courts, undefined, gameConfig.teammatePairs, gameConfig.courtConfigs, matches);

    setMatches(nextMatches);
    setMatchScores(toScoreMap(nextMatches));
    if (!gameId) {
      await createGame({ players, matches: nextMatches, config: gameConfig });
      return;
    }
    await persistGame({ matches: nextMatches });
  }, [createGame, gameConfig, gameId, matchScores, matches, persistGame, players]);

  const setMatchScore = useCallback(async (matchId: string, score: { team1: number; team2: number }) => {
    const nextMatches = matches.map((match) => match.id === matchId ? { ...match, score, status: 'completed' as const } : match);
    const nextScores = new Map(matchScores);
    nextScores.set(matchId, score);
    setMatches(nextMatches);
    setMatchScores(nextScores);
    if (gameId) {
      await persistGame({ matches: nextMatches });
    }
  }, [gameId, matchScores, matches, persistGame]);

  const resetSession = useCallback(() => {
    setGameId(null);
    setGameCode('');
    setPlayers([]);
    setMatches([]);
    setMatchScores(createEmptyScoreMap());
    setGameConfig(DEFAULT_CONFIG);
    setLastError(null);
  }, []);

  const standings = useMemo(() => computeStandings(players, matches, matchScores), [players, matches, matchScores]);
  const courtStatus = useMemo(() => computeCourtStatus(matches, matchScores, players, gameConfig.courts), [gameConfig.courts, matchScores, matches, players]);

  const value = useMemo<GameContextType>(() => ({
    gameId,
    gameCode,
    gameConfig,
    players,
    matches,
    matchScores,
    standings,
    currentMatches: courtStatus.currentByCourt,
    nextMatches: courtStatus.nextByCourt,
    waitingPlayers: courtStatus.waitingPlayers,
    isLive: matches.length > 0,
    isHydrating,
    lastError,
    createGame,
    joinGame,
    updateConfig,
    addPlayer,
    addPlayersBatch,
    removePlayer,
    togglePair,
    startOrUpdateSession,
    setMatchScore,
    subscribeToGame,
    resetSession,
  }), [addPlayer, addPlayersBatch, courtStatus.currentByCourt, courtStatus.nextByCourt, courtStatus.waitingPlayers, createGame, gameCode, gameConfig, gameId, isHydrating, joinGame, lastError, matchScores, matches, players, removePlayer, resetSession, setMatchScore, standings, startOrUpdateSession, subscribeToGame, togglePair, updateConfig]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within GameProvider');
  return context;
};
