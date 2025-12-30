
import React from 'react';
import { TileState, Team } from '../types';

interface TileProps {
  tile: TileState;
  onClick: (tile: TileState) => void;
  isCurrentTurn: boolean;
}

const Tile: React.FC<TileProps> = ({ tile, onClick, isCurrentTurn }) => {
  const getStatusClass = () => {
    switch (tile.status) {
      case Team.TEAM_1: return 'tile-team-1 shadow-lg shadow-orange-500/50 scale-105';
      case Team.TEAM_2: return 'tile-team-2 shadow-lg shadow-blue-500/50 scale-105';
      case Team.NEUTRAL: return 'tile-neutral text-gray-500';
      default: return 'tile-available hover:bg-yellow-400';
    }
  };

  const isDisabled = tile.status === Team.TEAM_1 || tile.status === Team.TEAM_2;

  return (
    <div 
      className={`hexagon ${getStatusClass()} ${isDisabled ? 'cursor-default' : 'cursor-pointer'}`}
      onClick={() => !isDisabled && onClick(tile)}
    >
      <div className="hex-inner">
        <span className="drop-shadow-md">{tile.letter}</span>
      </div>
    </div>
  );
};

export default Tile;
