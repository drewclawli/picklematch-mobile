export type SessionMode = 'create' | 'join';

export interface PlayerIdentity {
  id: string;
  name: string;
  avatarUrl?: string | null;
  isGuest?: boolean;
}

export interface Match {
  id: string;
  courtNumber: number;
  teamA: string[];
  teamB: string[];
  scoreA: number;
  scoreB: number;
  status: 'queued' | 'active' | 'finished';
  startedAt?: string;
  endedAt?: string;
}

export interface GameConfig {
  sessionName: string;
  courtCount: 1 | 2;
  pointsToWin: 11 | 15 | 21;
  winByTwo: boolean;
  rotateBenchAfter: number;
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

export type RootStackParamList = {
  Home: undefined;
};
