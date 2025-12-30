
import { TileState, Team } from './types';

export const BOARD_ROWS = 7;
export const TOTAL_TILES = 28;

// Alphabet excluding Q, W, X, Y (common for Czech AZ Kviz)
export const ALPHABET = "ABCDEFGHIJKLMNOPRSTUVZ".split("");

export const TEAM_NAMES = {
  [Team.TEAM_1]: "Oranžový Tým",
  [Team.TEAM_2]: "Modrý Tým",
};

export const TEAM_COLORS = {
  [Team.TEAM_1]: "bg-orange-500",
  [Team.TEAM_2]: "bg-blue-500",
};

export const generateInitialBoard = (): TileState[] => {
  const board: TileState[] = [];
  let id = 0;
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c <= r; c++) {
      const randomLetter = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
      board.push({
        id: id++,
        row: r,
        col: c,
        letter: randomLetter,
        status: Team.NONE
      });
    }
  }
  return board;
};
