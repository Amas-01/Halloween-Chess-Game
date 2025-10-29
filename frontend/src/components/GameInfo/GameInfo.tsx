import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const GameInfoContainer = styled.div`
  background: rgba(0, 0, 0, 0.8);
  border: 2px solid #ff6b35;
  border-radius: 15px;
  padding: 1.5rem;
  color: #ffa500;
  font-family: 'Creepster', cursive;
  min-width: 300px;
  box-shadow: 0 0 20px rgba(255, 107, 53, 0.5);
`;

const SectionTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: #ff8c00;
  text-align: center;
  text-shadow: 2px 2px 4px rgba(255, 107, 53, 0.7);
`;

const TurnIndicator = styled.div<{ currentPlayer: 'white' | 'black' }>`
  background: ${props => props.currentPlayer === 'white' 
    ? 'linear-gradient(45deg, #ffa500, #ff8c00)' 
    : 'linear-gradient(45deg, #4b0082, #2f0854)'};
  color: ${props => props.currentPlayer === 'white' ? '#0a0a15' : '#ffa500'};
  padding: 1rem;
  border-radius: 10px;
  text-align: center;
  font-size: 1.2rem;
  margin-bottom: 1rem;
  font-weight: bold;
  animation: pulse 2s ease-in-out infinite;

  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
`;

const GameStatus = styled.div<{ status: 'active' | 'check' | 'checkmate' | 'stalemate' | 'draw' }>`
  background: ${props => {
    switch (props.status) {
      case 'active': return 'rgba(0, 255, 0, 0.2)';
      case 'check': return 'rgba(255, 165, 0, 0.3)';
      case 'checkmate': return 'rgba(255, 0, 0, 0.3)';
      case 'stalemate': return 'rgba(128, 128, 128, 0.3)';
      case 'draw': return 'rgba(128, 128, 128, 0.3)';
      default: return 'rgba(0, 255, 0, 0.2)';
    }
  }};
  border: 2px solid ${props => {
    switch (props.status) {
      case 'active': return '#00ff00';
      case 'check': return '#ffa500';
      case 'checkmate': return '#ff0000';
      case 'stalemate': return '#808080';
      case 'draw': return '#808080';
      default: return '#00ff00';
    }
  }};
  padding: 1rem;
  border-radius: 8px;
  text-align: center;
  margin-bottom: 1rem;
  font-weight: bold;
`;

const MoveHistory = styled.div`
  max-height: 200px;
  overflow-y: auto;
  background: rgba(255, 107, 53, 0.1);
  border: 1px solid #ff6b35;
  border-radius: 8px;
  padding: 1rem;
  margin: 1rem 0;
`;

const MoveItem = styled.div<{ isWhite: boolean }>`
  display: flex;
  justify-content: space-between;
  padding: 0.5rem;
  margin: 0.25rem 0;
  background: ${props => props.isWhite ? 'rgba(255, 165, 0, 0.1)' : 'rgba(75, 0, 130, 0.1)'};
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
`;

const MoveNumber = styled.span`
  color: #ff8c00;
  font-weight: bold;
  margin-right: 1rem;
`;

const MoveNotation = styled.span`
  color: #ffa500;
`;

const Timer = styled.div`
  display: flex;
  justify-content: space-between;
  margin: 1rem 0;
  gap: 1rem;
`;

const PlayerTimer = styled.div<{ isActive: boolean }>`
  flex: 1;
  background: ${props => props.isActive ? 'rgba(255, 107, 53, 0.3)' : 'rgba(255, 107, 53, 0.1)'};
  border: 2px solid #ff6b35;
  border-radius: 8px;
  padding: 0.8rem;
  text-align: center;
  font-size: 1.1rem;
  font-weight: bold;
`;

const CapturedPieces = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 1rem 0;
  min-height: 40px;
  background: rgba(255, 107, 53, 0.1);
  border-radius: 8px;
  padding: 0.5rem;
`;

const CapturedPiece = styled.div<{ color: 'white' | 'black' }>`
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: ${props => props.color === 'white' ? '#ffa500' : '#4b0082'};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: ${props => props.color === 'white' ? '#0a0a15' : '#ffa500'};
`;

const ActionButton = styled.button`
  background: linear-gradient(45deg, #ff6b35, #ff8c00);
  color: #0a0a15;
  border: none;
  padding: 0.8rem 1.5rem;
  font-size: 1rem;
  font-family: 'Creepster', cursive;
  border-radius: 8px;
  cursor: pointer;
  margin: 0.5rem 0;
  transition: all 0.3s ease;
  width: 100%;
  box-shadow: 0 4px 15px rgba(255, 107, 53, 0.4);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(255, 107, 53, 0.6);
    background: linear-gradient(45deg, #ff8c00, #ffa500);
  }

  &:disabled {
    background: #666;
    cursor: not-allowed;
    transform: none;
  }
`;

const GameStats = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin: 1rem 0;
`;

const StatItem = styled.div`
  background: rgba(255, 107, 53, 0.1);
  border: 1px solid #ff6b35;
  border-radius: 8px;
  padding: 0.8rem;
  text-align: center;
`;

const StatLabel = styled.div`
  font-size: 0.8rem;
  color: rgba(255, 165, 0, 0.7);
  margin-bottom: 0.3rem;
`;

const StatValue = styled.div`
  font-size: 1.1rem;
  font-weight: bold;
  color: #ffa500;
`;

interface Move {
  moveNumber: number;
  whiteMove: string;
  blackMove?: string;
  timestamp: Date;
}

interface GameInfoProps {
  currentPlayer: 'white' | 'black';
  gameStatus: 'active' | 'check' | 'checkmate' | 'stalemate' | 'draw';
  moveHistory: Move[];
  whiteTime: number;
  blackTime: number;
  capturedWhite: string[];
  capturedBlack: string[];
  onResign?: () => void;
  onOfferDraw?: () => void;
  onRematch?: () => void;
  isUserTurn?: boolean;
  gameStats?: {
    totalMoves: number;
    whiteCaptures: number;
    blackCaptures: number;
    gameTime: string;
  };
}

const GameInfo: React.FC<GameInfoProps> = ({
  currentPlayer,
  gameStatus,
  moveHistory,
  whiteTime,
  blackTime,
  capturedWhite,
  capturedBlack,
  onResign,
  onOfferDraw,
  onRematch,
  isUserTurn = false,
  gameStats
}) => {
  const [localWhiteTime, setLocalWhiteTime] = useState(whiteTime);
  const [localBlackTime, setLocalBlackTime] = useState(blackTime);

  // Timer effect
  useEffect(() => {
    if (gameStatus !== 'active') return;

    const interval = setInterval(() => {
      if (currentPlayer === 'white') {
        setLocalWhiteTime(prev => Math.max(0, prev - 1));
      } else {
        setLocalBlackTime(prev => Math.max(0, prev - 1));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [currentPlayer, gameStatus]);

  // Update times when props change
  useEffect(() => {
    setLocalWhiteTime(whiteTime);
    setLocalBlackTime(blackTime);
  }, [whiteTime, blackTime]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusText = () => {
    switch (gameStatus) {
      case 'active': return isUserTurn ? 'Your Turn!' : 'Opponent Turn';
      case 'check': return isUserTurn ? 'Check!' : 'Opponent in Check!';
      case 'checkmate': return isUserTurn ? 'You Win!' : 'You Lose!';
      case 'stalemate': return 'Stalemate!';
      case 'draw': return 'Draw!';
      default: return 'Game Active';
    }
  };

  const getPieceSymbol = (piece: string) => {
    const symbols: { [key: string]: string } = {
      'P': '♟', 'N': '♞', 'B': '♝', 'R': '♜', 'Q': '♛', 'K': '♚',
      'p': '♙', 'n': '♘', 'b': '♗', 'r': '♖', 'q': '♕', 'k': '♔'
    };
    return symbols[piece] || piece;
  };

  return (
    <GameInfoContainer>
      <SectionTitle>🎃 Game Info 🦇</SectionTitle>
      
      <TurnIndicator currentPlayer={currentPlayer}>
        {currentPlayer === 'white' ? '⚪ White' : '⚫ Black'} Turn
      </TurnIndicator>

      <GameStatus status={gameStatus}>
        {getStatusText()}
      </GameStatus>

      <Timer>
        <PlayerTimer isActive={currentPlayer === 'white'}>
          ⚪ White: {formatTime(localWhiteTime)}
        </PlayerTimer>
        <PlayerTimer isActive={currentPlayer === 'black'}>
          ⚫ Black: {formatTime(localBlackTime)}
        </PlayerTimer>
      </Timer>

      {gameStats && (
        <GameStats>
          <StatItem>
            <StatLabel>Total Moves</StatLabel>
            <StatValue>{gameStats.totalMoves}</StatValue>
          </StatItem>
          <StatItem>
            <StatLabel>Game Time</StatLabel>
            <StatValue>{gameStats.gameTime}</StatValue>
          </StatItem>
          <StatItem>
            <StatLabel>White Captures</StatLabel>
            <StatValue>{gameStats.whiteCaptures}</StatValue>
          </StatItem>
          <StatItem>
            <StatLabel>Black Captures</StatLabel>
            <StatValue>{gameStats.blackCaptures}</StatValue>
          </StatItem>
        </GameStats>
      )}

      <SectionTitle>Captured Pieces</SectionTitle>
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
          By White: {capturedBlack.length === 0 ? 'None' : ''}
        </div>
        <CapturedPieces>
          {capturedBlack.map((piece, index) => (
            <CapturedPiece key={`black-${index}`} color="black">
              {getPieceSymbol(piece)}
            </CapturedPiece>
          ))}
        </CapturedPieces>
      </div>
      
      <div>
        <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
          By Black: {capturedWhite.length === 0 ? 'None' : ''}
        </div>
        <CapturedPieces>
          {capturedWhite.map((piece, index) => (
            <CapturedPiece key={`white-${index}`} color="white">
              {getPieceSymbol(piece)}
            </CapturedPiece>
          ))}
        </CapturedPieces>
      </div>

      <SectionTitle>Move History</SectionTitle>
      <MoveHistory>
        {moveHistory.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'rgba(255, 165, 0, 0.6)' }}>
            No moves yet
          </div>
        ) : (
          moveHistory.map((move, index) => (
            <MoveItem key={index} isWhite={index % 2 === 0}>
              <MoveNumber>{move.moveNumber}.</MoveNumber>
              <div>
                <MoveNotation>{move.whiteMove}</MoveNotation>
                {move.blackMove && <MoveNotation> {move.blackMove}</MoveNotation>}
              </div>
            </MoveItem>
          ))
        )}
      </MoveHistory>

      {gameStatus === 'active' && (
        <div>
          <ActionButton onClick={onResign} disabled={!isUserTurn}>
            🏳️ Resign
          </ActionButton>
          <ActionButton onClick={onOfferDraw} disabled={!isUserTurn}>
            🤝 Offer Draw
          </ActionButton>
        </div>
      )}

      {['checkmate', 'stalemate', 'draw'].includes(gameStatus) && onRematch && (
        <ActionButton onClick={onRematch}>
          🔄 Request Rematch
        </ActionButton>
      )}
    </GameInfoContainer>
  );
};

export default GameInfo;