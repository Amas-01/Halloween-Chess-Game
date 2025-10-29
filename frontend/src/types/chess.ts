// Chess piece types
export enum PieceType {
  PAWN = 1,
  KNIGHT = 2,
  BISHOP = 3,
  ROOK = 4,
  QUEEN = 5,
  KING = 6
}

// Chess colors
export enum PieceColor {
  WHITE = 8,
  BLACK = 16
}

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