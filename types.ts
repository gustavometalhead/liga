export interface Team {
  id: string;
  name: string;
  shortName?: string;
  score: number;
  logoUrl: string;
  primaryColor?: string;
}

export interface Competition {
  name: string;
  logoUrl: string;
}

export interface MatchTime {
  minutes: number;
  seconds: number;
  isRunning: boolean;
  extraTime: number;
}
