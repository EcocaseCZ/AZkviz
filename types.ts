
export enum Team {
  NONE = 0,
  TEAM_1 = 1, // Orange
  TEAM_2 = 2, // Blue
  NEUTRAL = 3  // Black (captured/blocked)
}

export interface TileState {
  id: number;
  row: number;
  col: number;
  letter: string;
  status: Team;
}

export interface QuestionData {
  question: string;
  answer: string;
  hint: string;
}

export interface GameState {
  board: TileState[];
  currentTurn: Team.TEAM_1 | Team.TEAM_2;
  winner: Team | null;
  selectedTile: TileState | null;
}
