import { useState, useEffect, useCallback } from 'react';
import { PieceType, PieceColor } from '../components/ChessBoard/ChessBoard';

export interface ChessPiece {
  type: PieceType;
  color: PieceColor;
  position: [number, number, number];
}

export interface GameState {
  pieces: ChessPiece[];
  currentPlayer: 'white' | 'black';
  selectedSquare: [number, number] | null;
  validMoves: [number, number][];
  moveHistory: Array<{
    from: [number, number];
    to: [number, number];
    piece: ChessPiece;
    captured?: ChessPiece;
  }>;
  gameStatus: 'waiting' | 'active' | 'checkmate' | 'stalemate' | 'draw' | 'resign';
  winner?: 'white' | 'black' | 'draw';
}

const initialPieces: ChessPiece[] = [
  // White pieces (back row)
  { type: PieceType.ROOK, color: PieceColor.WHITE, position: [-3.5, 0.5, -3.5] },
  { type: PieceType.KNIGHT, color: PieceColor.WHITE, position: [-2.5, 0.5, -3.5] },
  { type: PieceType.BISHOP, color: PieceColor.WHITE, position: [-1.5, 0.5, -3.5] },
  { type: PieceType.QUEEN, color: PieceColor.WHITE, position: [-0.5, 0.5, -3.5] },
  { type: PieceType.KING, color: PieceColor.WHITE, position: [0.5, 0.5, -3.5] },
  { type: PieceType.BISHOP, color: PieceColor.WHITE, position: [1.5, 0.5, -3.5] },
  { type: PieceType.KNIGHT, color: PieceColor.WHITE, position: [2.5, 0.5, -3.5] },
  { type: PieceType.ROOK, color: PieceColor.WHITE, position: [3.5, 0.5, -3.5] },
  // White pawns
  ...Array.from({ length: 8 }, (_, i) => ({
    type: PieceType.PAWN,
    color: PieceColor.WHITE,
    position: [i - 3.5, 0.5, -2.5] as [number, number, number]
  })),
  // Black pieces (back row)
  { type: PieceType.ROOK, color: PieceColor.BLACK, position: [-3.5, 0.5, 3.5] as [number, number, number] },
  { type: PieceType.KNIGHT, color: PieceColor.BLACK, position: [-2.5, 0.5, 3.5] as [number, number, number] },
  { type: PieceType.BISHOP, color: PieceColor.BLACK, position: [-1.5, 0.5, 3.5] as [number, number, number] },
  { type: PieceType.QUEEN, color: PieceColor.BLACK, position: [-0.5, 0.5, 3.5] as [number, number, number] },
  { type: PieceType.KING, color: PieceColor.BLACK, position: [0.5, 0.5, 3.5] as [number, number, number] },
  { type: PieceType.BISHOP, color: PieceColor.BLACK, position: [1.5, 0.5, 3.5] as [number, number, number] },
  { type: PieceType.KNIGHT, color: PieceColor.BLACK, position: [2.5, 0.5, 3.5] as [number, number, number] },
  { type: PieceType.ROOK, color: PieceColor.BLACK, position: [3.5, 0.5, 3.5] as [number, number, number] },
  // Black pawns
  ...Array.from({ length: 8 }, (_, i) => ({
    type: PieceType.PAWN,
    color: PieceColor.BLACK,
    position: [i - 3.5, 0.5, 2.5] as [number, number, number]
  }))
];

export const useGameState = () => {
  const [gameState, setGameState] = useState<GameState>({
    pieces: initialPieces,
    currentPlayer: 'white',
    selectedSquare: null,
    validMoves: [],
    moveHistory: [],
    gameStatus: 'active'
  });

  // Get piece at position
  const getPieceAt = useCallback((x: number, z: number): ChessPiece | null => {
    return gameState.pieces.find(piece => 
      Math.round(piece.position[0]) === x && 
      Math.round(piece.position[2]) === z
    ) || null;
  }, [gameState.pieces]);

  // Calculate valid moves for a piece (simplified chess rules)
  const calculateValidMoves = useCallback((piece: ChessPiece): [number, number][] => {
    const [x, , z] = piece.position;
    const moves: [number, number][] = [];
    
    switch (piece.type) {
      case PieceType.PAWN:
        const direction = piece.color === PieceColor.WHITE ? -1 : 1;
        const startRow = piece.color === PieceColor.WHITE ? -2.5 : 2.5;
        
        // Forward move
        const forwardPos = [x, z + direction] as [number, number];
        if (!getPieceAt(forwardPos[0], forwardPos[1])) {
          moves.push(forwardPos);
          
          // Double move from start
          if (z === startRow) {
            const doubleForwardPos = [x, z + 2 * direction] as [number, number];
            if (!getPieceAt(doubleForwardPos[0], doubleForwardPos[1])) {
              moves.push(doubleForwardPos);
            }
          }
        }
        
        // Capture moves
        [-1, 1].forEach(dx => {
          const capturePos = [x + dx, z + direction] as [number, number];
          const targetPiece = getPieceAt(capturePos[0], capturePos[1]);
          if (targetPiece && targetPiece.color !== piece.color) {
            moves.push(capturePos);
          }
        });
        break;
        
      case PieceType.KNIGHT:
        const knightMoves = [
          [2, 1], [2, -1], [-2, 1], [-2, -1],
          [1, 2], [1, -2], [-1, 2], [-1, -2]
        ];
        knightMoves.forEach(([dx, dz]) => {
          const newPos = [x + dx, z + dz] as [number, number];
          const targetPiece = getPieceAt(newPos[0], newPos[1]);
          if (Math.abs(newPos[0]) <= 3.5 && Math.abs(newPos[1]) <= 3.5 && 
              (!targetPiece || targetPiece.color !== piece.color)) {
            moves.push(newPos);
          }
        });
        break;
        
      case PieceType.BISHOP:
        for (let i = 1; i <= 7; i++) {
          [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dx, dz]) => {
            const newPos = [x + dx * i, z + dz * i] as [number, number];
            const targetPiece = getPieceAt(newPos[0], newPos[1]);
            if (Math.abs(newPos[0]) <= 3.5 && Math.abs(newPos[1]) <= 3.5) {
              if (!targetPiece) {
                moves.push(newPos);
              } else if (targetPiece.color !== piece.color) {
                moves.push(newPos);
                return; // Stop in this direction
              }
            }
          });
        }
        break;
        
      case PieceType.ROOK:
        [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dx, dz]) => {
          for (let i = 1; i <= 7; i++) {
            const newPos = [x + dx * i, z + dz * i] as [number, number];
            const targetPiece = getPieceAt(newPos[0], newPos[1]);
            if (Math.abs(newPos[0]) <= 3.5 && Math.abs(newPos[1]) <= 3.5) {
              if (!targetPiece) {
                moves.push(newPos);
              } else if (targetPiece.color !== piece.color) {
                moves.push(newPos);
                break; // Stop in this direction
              }
            }
          }
        });
        break;
        
      case PieceType.QUEEN:
        // Combine rook and bishop moves
        [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dx, dz]) => {
          for (let i = 1; i <= 7; i++) {
            const newPos = [x + dx * i, z + dz * i] as [number, number];
            const targetPiece = getPieceAt(newPos[0], newPos[1]);
            if (Math.abs(newPos[0]) <= 3.5 && Math.abs(newPos[1]) <= 3.5) {
              if (!targetPiece) {
                moves.push(newPos);
              } else if (targetPiece.color !== piece.color) {
                moves.push(newPos);
                break; // Stop in this direction
              }
            }
          }
        });
        break;
        
      case PieceType.KING:
        [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dx, dz]) => {
          const newPos = [x + dx, z + dz] as [number, number];
          const targetPiece = getPieceAt(newPos[0], newPos[1]);
          if (Math.abs(newPos[0]) <= 3.5 && Math.abs(newPos[1]) <= 3.5 && 
              (!targetPiece || targetPiece.color !== piece.color)) {
            moves.push(newPos);
          }
        });
        break;
    }
    
    return moves;
  }, [getPieceAt]);

  // Handle square click
  const handleSquareClick = useCallback((x: number, z: number) => {
    const square: [number, number] = [x, z];
    const piece = getPieceAt(x, z);
    
    if (gameState.selectedSquare) {
      // Try to make a move
      const [fromX, fromZ] = gameState.selectedSquare;
      const fromPiece = getPieceAt(fromX, fromZ);
      
      if (fromPiece && fromPiece.color === (gameState.currentPlayer === 'white' ? PieceColor.WHITE : PieceColor.BLACK)) {
        const isValidMove = gameState.validMoves.some(([vx, vz]) => vx === x && vz === z);
        
        if (isValidMove) {
          // Make the move
          const capturedPiece = getPieceAt(x, z);
          
          setGameState(prev => ({
            ...prev,
            pieces: prev.pieces.map(p => {
              if (p === fromPiece) {
                return { ...p, position: [x, 0.5, z] };
              }
              if (p === capturedPiece) {
                return null;
              }
              return p;
            }).filter(Boolean) as ChessPiece[],
            currentPlayer: prev.currentPlayer === 'white' ? 'black' : 'white',
            selectedSquare: null,
            validMoves: [],
            moveHistory: [...prev.moveHistory, {
              from: gameState.selectedSquare!,
              to: square,
              piece: fromPiece,
              captured: capturedPiece || undefined
            }]
          }));
        }
      } else {
        // Select new piece if it belongs to current player
        if (piece && piece.color === (gameState.currentPlayer === 'white' ? PieceColor.WHITE : PieceColor.BLACK)) {
          const validMoves = calculateValidMoves(piece);
          setGameState(prev => ({
            ...prev,
            selectedSquare: square,
            validMoves
          }));
        } else {
          // Deselect
          setGameState(prev => ({
            ...prev,
            selectedSquare: null,
            validMoves: []
          }));
        }
      }
    } else {
      // Select piece if it belongs to current player
      if (piece && piece.color === (gameState.currentPlayer === 'white' ? PieceColor.WHITE : PieceColor.BLACK)) {
        const validMoves = calculateValidMoves(piece);
        setGameState(prev => ({
          ...prev,
          selectedSquare: square,
          validMoves
        }));
      }
    }
  }, [gameState.selectedSquare, gameState.currentPlayer, gameState.validMoves, getPieceAt, calculateValidMoves]);

  // Reset game
  const resetGame = useCallback(() => {
    setGameState({
      pieces: initialPieces,
      currentPlayer: 'white',
      selectedSquare: null,
      validMoves: [],
      moveHistory: [],
      gameStatus: 'active'
    });
  }, []);

  return {
    gameState,
    handleSquareClick,
    resetGame,
    getPieceAt
  };
};