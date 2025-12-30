
import { TileState, Team } from '../types';

/**
 * Returns neighbors of a tile in a triangular hex grid
 * Using axial coordinates or simpler row/col mapping for triangle
 */
export const getNeighbors = (tile: TileState, board: TileState[]): TileState[] => {
  const neighbors: TileState[] = [];
  const { row, col } = tile;

  // Potential neighbor relative positions
  const potentials = [
    { r: row - 1, c: col - 1 }, // Top Left
    { r: row - 1, c: col },     // Top Right
    { r: row, c: col - 1 },     // Left
    { r: row, c: col + 1 },     // Right
    { r: row + 1, c: col },     // Bottom Left
    { r: row + 1, c: col + 1 }, // Bottom Right
  ];

  potentials.forEach(p => {
    const neighbor = board.find(t => t.row === p.r && t.col === p.c);
    if (neighbor) neighbors.push(neighbor);
  });

  return neighbors;
};

/**
 * Checks if a team has connected all three sides of the triangle.
 * Sides:
 * 1. Left boundary: col == 0
 * 2. Right boundary: col == row
 * 3. Bottom boundary: row == 6 (last row)
 */
export const checkWinCondition = (team: Team, board: TileState[]): boolean => {
  if (team === Team.NONE || team === Team.NEUTRAL) return false;

  const teamTiles = board.filter(t => t.status === team);
  if (teamTiles.length < 7) return false; // Minimum tiles needed to potentially bridge

  const hasPath = (startTiles: TileState[], targetPredicates: ((t: TileState) => boolean)[]): boolean => {
    if (startTiles.length === 0) return false;

    const visited = new Set<number>();
    const queue: TileState[] = [...startTiles];
    
    const metTargets = new Set<number>();

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current.id)) continue;
      visited.add(current.id);

      // Check which sides this tile touches
      targetPredicates.forEach((predicate, idx) => {
        if (predicate(current)) metTargets.add(idx);
      });

      if (metTargets.size === 3) return true;

      const neighbors = getNeighbors(current, board).filter(n => n.status === team && !visited.has(n.id));
      queue.push(...neighbors);
    }

    return false;
  };

  const isLeft = (t: TileState) => t.col === 0;
  const isRight = (t: TileState) => t.col === t.row;
  const isBottom = (t: TileState) => t.row === 6;

  // We start from any tile and see if the BFS reaches all 3 predicates
  // In AZ Kviz, any contiguous group of tiles must touch all three sides.
  // Actually, we need to check every connected component.
  const unvisitedTeamTiles = new Set(teamTiles.map(t => t.id));
  
  while (unvisitedTeamTiles.size > 0) {
    const startId = unvisitedTeamTiles.values().next().value;
    const startTile = teamTiles.find(t => t.id === startId)!;
    
    // Perform BFS from this component
    const componentVisited = new Set<number>();
    const queue: TileState[] = [startTile];
    const metTargets = new Set<number>();

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (componentVisited.has(current.id)) continue;
      componentVisited.add(current.id);
      unvisitedTeamTiles.delete(current.id);

      if (isLeft(current)) metTargets.add(0);
      if (isRight(current)) metTargets.add(1);
      if (isBottom(current)) metTargets.add(2);

      if (metTargets.size === 3) return true;

      const neighbors = getNeighbors(current, board).filter(n => n.status === team && !componentVisited.has(n.id));
      queue.push(...neighbors);
    }
  }

  return false;
};
