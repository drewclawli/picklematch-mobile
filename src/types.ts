import type { Match as ScheduledMatch, CourtConfig, TeammatePair } from './lib/scheduler';

export type SessionMode = 'create' | 'join';
export type SessionTab = 'Setup' | 'Players' | 'Courts' | 'Wrap';

export interface PlayerIdentity {
  id: string;
  name: string;
  avatarUrl?: string | null;
  isGuest?: boolean;
}

export type Match = ScheduledMatch;

export interface GameConfig {
  gameDuration: 5 | 10 | 12 | 15;
  totalTime: 30 | 45 | 60 | 90 | 120;
  courts: 1 | 2;
  courtConfigs: CourtConfig[];
  teammatePairs: TeammatePair[];
}

export interface SessionSummary {
  id: string;
  code: string;
  hostId: string;
  status: 'draft' | 'live' | 'complete';
  config: GameConfig;
  createdAt: string;
  updatedAt: string;
}

export interface PlayerStanding {
  player: string;
  wins: number;
  losses: number;
  pointsFor: number;
  pointsAgainst: number;
  differential: number;
  matchesPlayed: number;
  winRate: number;
}

export type RootStackParamList = {
  Home: undefined;
  Session: { mode?: SessionMode; code?: string } | undefined;
};

export type SessionTabParamList = {
  Setup: undefined;
  Players: undefined;
  Courts: undefined;
  Wrap: undefined;
};
