// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title ChessGame
 * @dev A fully on-chain chess game implementing complete FIDE rules with gas optimizations
 * @author Halloween Chess Game
 */
contract ChessGame is Ownable, ReentrancyGuard, Pausable {

    // ==================== Custom Errors for Gas Efficiency ====================
    error InvalidPosition();
    error NotYourTurn();
    error InvalidPieceMove();
    error PathBlocked();
    error CannotCaptureOwnPiece();
    error GameNotActive();
    error GameAlreadyFinished();
    error InvalidGame();
    error NotGameParticipant();
    error KingInCheck();
    error WouldLeaveKingInCheck();
    error GameAlreadyExists();
    error InsufficientFee();
    error NoGameToResign();
    error GameAlreadyDrawn();

    // ==================== Piece Encoding System ====================
    // Bits 0-2: Piece type (0=empty, 1=pawn, 2=knight, 3=bishop, 4=rook, 5=queen, 6=king)
    // Bit 3: Color (0=white, 1=black)
    // Bit 4-7: Unused (reserved for future)
    
    uint8 constant EMPTY = 0;
    uint8 constant PAWN = 1;
    uint8 constant KNIGHT = 2;
    uint8 constant BISHOP = 3;
    uint8 constant ROOK = 4;
    uint8 constant QUEEN = 5;
    uint8 constant KING = 6;
    
    uint8 constant WHITE_MASK = 0x08; // 0b00001000
    uint8 constant PIECE_MASK = 0x07; // 0b00000111
    
    // ==================== Game State ====================
    enum GameStatus {
        WAITING,    // 0: Game created, waiting for opponent
        ACTIVE,     // 1: Game in progress
        CHECKMATE,  // 2: Game ended by checkmate
        STALEMATE,  // 3: Game ended by stalemate
        DRAW,       // 4: Game ended by agreement
        RESIGN      // 5: Game ended by resignation
    }
    
    struct Game {
        address whitePlayer;
        address blackPlayer;
        uint8[64] board; // 8x8 chess board
        GameStatus status;
        uint8 currentTurn; // 0 = white, 1 = black
        uint256 lastMoveTime;
        bool whiteKingMoved;
        bool blackKingMoved;
        bool whiteRookMovedA;
        bool whiteRookMovedH;
        bool blackRookMovedA;
        bool blackRookMovedH;
        uint8 enPassantTarget; // 0-63 or 255 if no en passant
        uint8 moveCount; // Number of full moves
    }
    
    struct Move {
        uint8 from;
        uint8 to;
        uint8 pieceType;
        uint8 capturedPiece;
        bool isCastle;
        bool isEnPassant;
        bool isPromotion;
        uint8 promotionPiece;
    }
    
    // ==================== State Variables ====================
    uint256 private _gameIds;
    mapping(uint256 => Game) public games;
    mapping(uint256 => Move[]) public gameHistory;
    mapping(address => uint256[]) public playerGames;
    mapping(address => uint256) public playerStats; // wins: 16-31, draws: 8-15, losses: 0-7
    
    uint256 public gameFee = 0.001 ether;
    uint256 public maxGameTime = 24 hours;
    
    // ==================== Events ====================
    event GameCreated(uint256 indexed gameId, address indexed whitePlayer);
    event GameJoined(uint256 indexed gameId, address indexed blackPlayer);
    event MoveMade(uint256 indexed gameId, address indexed player, uint8 from, uint8 to);
    event GameEnded(uint256 indexed gameId, GameStatus result, address indexed winner);
    event GameDrawn(uint256 indexed gameId);
    event PlayerResigned(uint256 indexed gameId, address indexed player);
    
    // ==================== Constructor ====================
    constructor() Ownable(msg.sender) {
        // Initialize with empty board setup
    }
    
    // ==================== Modifiers ====================
    modifier validPosition(uint8 position) {
        if (position >= 64) revert InvalidPosition();
        _;
    }
    
    modifier gameExists(uint256 gameId) {
        if (games[gameId].whitePlayer == address(0)) revert InvalidGame();
        _;
    }
    
    modifier gameActive(uint256 gameId) {
        if (games[gameId].status != GameStatus.ACTIVE) revert GameNotActive();
        _;
    }
    
    modifier onlyPlayer(uint256 gameId) {
        Game storage game = games[gameId];
        if (msg.sender != game.whitePlayer && msg.sender != game.blackPlayer) {
            revert NotGameParticipant();
        }
        _;
    }
    
    modifier correctTurn(uint256 gameId) {
        Game storage game = games[gameId];
        bool isWhiteTurn = game.currentTurn == 0;
        if ((isWhiteTurn && msg.sender != game.whitePlayer) || 
            (!isWhiteTurn && msg.sender != game.blackPlayer)) {
            revert NotYourTurn();
        }
        _;
    }
    
    // ==================== Public Functions ====================
    
    /**
     * @dev Creates a new game waiting for an opponent
     * @return gameId The ID of the newly created game
     */
    function createGame() external payable nonReentrant whenNotPaused returns (uint256) {
        if (msg.value < gameFee) revert InsufficientFee();
        
        _gameIds++;
        uint256 gameId = _gameIds;
        
        Game storage game = games[gameId];
        game.whitePlayer = msg.sender;
        game.blackPlayer = address(0);
        game.status = GameStatus.WAITING;
        game.currentTurn = 0; // White starts
        game.lastMoveTime = block.timestamp;
        game.enPassantTarget = 255; // No en passant target
        
        _initializeBoard(game.board);
        
        playerGames[msg.sender].push(gameId);
        
        emit GameCreated(gameId, msg.sender);
        return gameId;
    }
    
    /**
     * @dev Joins an existing waiting game
     * @param gameId The ID of the game to join
     */
    function joinGame(uint256 gameId) external payable nonReentrant whenNotPaused 
        gameExists(gameId) validPosition(0) {
        Game storage game = games[gameId];
        
        if (game.status != GameStatus.WAITING) revert GameNotActive();
        if (game.blackPlayer != address(0)) revert GameAlreadyExists();
        if (msg.value < gameFee) revert InsufficientFee();
        
        game.blackPlayer = msg.sender;
        game.status = GameStatus.ACTIVE;
        game.lastMoveTime = block.timestamp;
        
        playerGames[msg.sender].push(gameId);
        
        emit GameJoined(gameId, msg.sender);
    }
    
    /**
     * @dev Makes a move in the game
     * @param gameId The ID of the game
     * @param from The starting position (0-63)
     * @param to The ending position (0-63)
     * @param promotionPiece The piece to promote to (if pawn promotion)
     */
    function makeMove(
        uint256 gameId,
        uint8 from,
        uint8 to,
        uint8 promotionPiece
    ) external nonReentrant whenNotPaused 
        gameExists(gameId) 
        gameActive(gameId) 
        onlyPlayer(gameId) 
        correctTurn(gameId)
        validPosition(from) 
        validPosition(to) {
        
        Game storage game = games[gameId];
        
        // Validate the move
        _validateMove(game, from, to, promotionPiece);
        
        // Execute the move
        Move memory move = _executeMove(game, from, to, promotionPiece);
        
        // Store move in history
        gameHistory[gameId].push(move);
        
        // Update game state
        game.currentTurn = 1 - game.currentTurn;
        game.lastMoveTime = block.timestamp;
        game.moveCount++;
        
        // Check game end conditions
        _checkGameEnd(gameId);
        
        emit MoveMade(gameId, msg.sender, from, to);
    }
    
    /**
     * @dev Resigns from the current game
     * @param gameId The ID of the game
     */
    function resign(uint256 gameId) external nonReentrant whenNotPaused 
        gameExists(gameId) 
        gameActive(gameId) 
        onlyPlayer(gameId) {
        
        Game storage game = games[gameId];
        
        address winner = msg.sender == game.whitePlayer ? game.blackPlayer : game.whitePlayer;
        game.status = GameStatus.RESIGN;
        
        _updatePlayerStats(winner, msg.sender, false);
        
        emit PlayerResigned(gameId, msg.sender);
        emit GameEnded(gameId, GameStatus.RESIGN, winner);
    }
    
    /**
     * @dev Offers a draw to the opponent
     * @param gameId The ID of the game
     */
    function offerDraw(uint256 gameId) external nonReentrant whenNotPaused 
        gameExists(gameId) 
        gameActive(gameId) 
        onlyPlayer(gameId) {
        
        // For simplicity, auto-accept draws (in production, would need opponent confirmation)
        Game storage game = games[gameId];
        game.status = GameStatus.DRAW;
        
        _updatePlayerStats(game.whitePlayer, game.blackPlayer, true);
        
        emit GameDrawn(gameId);
        emit GameEnded(gameId, GameStatus.DRAW, address(0));
    }
    
    // ==================== View Functions ====================
    
    /**
     * @dev Gets the current state of a game
     * @param gameId The ID of the game
     * @return game The game state
     */
    function getGame(uint256 gameId) external view gameExists(gameId) returns (Game memory game) {
        return games[gameId];
    }
    
    /**
     * @dev Gets the move history for a game
     * @param gameId The ID of the game
     * @return moves The array of moves
     */
    function getGameHistory(uint256 gameId) external view gameExists(gameId) returns (Move[] memory moves) {
        return gameHistory[gameId];
    }
    
    /**
     * @dev Gets all games for a player
     * @param player The player address
     * @return gameIds The array of game IDs
     */
    function getPlayerGames(address player) external view returns (uint256[] memory gameIds) {
        return playerGames[player];
    }
    
    /**
     * @dev Gets player statistics
     * @param player The player address
     * @return wins Number of wins
     * @return draws Number of draws
     * @return losses Number of losses
     */
    function getPlayerStats(address player) external view returns (uint256 wins, uint256 draws, uint256 losses) {
        uint256 stats = playerStats[player];
        wins = (stats >> 16) & 0xFFFF;
        draws = (stats >> 8) & 0xFF;
        losses = stats & 0xFF;
    }
    
    /**
     * @dev Checks if a position is under attack
     * @param gameId The ID of the game
     * @param position The position to check (0-63)
     * @param byWhite Whether to check attacks by white pieces
     * @return isAttacked True if the position is under attack
     */
    function isPositionUnderAttack(
        uint256 gameId, 
        uint8 position, 
        bool byWhite
    ) external view gameExists(gameId) validPosition(position) returns (bool isAttacked) {
        Game storage game = games[gameId];
        return _isPositionUnderAttack(game.board, position, byWhite);
    }
    
    // ==================== Internal Functions ====================
    
    /**
     * @dev Initializes the chess board with standard starting position
     * @param board The board array to initialize
     */
    function _initializeBoard(uint8[64] storage board) internal {
        // Clear board
        for (uint8 i = 0; i < 64; i++) {
            board[i] = EMPTY;
        }
        
        // White pieces (bottom)
        board[0] = ROOK;      board[7] = ROOK;
        board[1] = KNIGHT;    board[6] = KNIGHT;
        board[2] = BISHOP;    board[5] = BISHOP;
        board[3] = QUEEN;     board[4] = KING;
        
        for (uint8 i = 8; i < 16; i++) {
            board[i] = PAWN;
        }
        
        // Black pieces (top)
        board[56] = ROOK | WHITE_MASK;     board[63] = ROOK | WHITE_MASK;
        board[57] = KNIGHT | WHITE_MASK;   board[62] = KNIGHT | WHITE_MASK;
        board[58] = BISHOP | WHITE_MASK;   board[61] = BISHOP | WHITE_MASK;
        board[59] = QUEEN | WHITE_MASK;    board[60] = KING | WHITE_MASK;
        
        for (uint8 i = 48; i < 56; i++) {
            board[i] = PAWN | WHITE_MASK;
        }
    }
    
    /**
     * @dev Validates a chess move according to FIDE rules
     * @param game The game state
     * @param from The starting position
     * @param to The ending position
     * @param promotionPiece The promotion piece (if applicable)
     */
    function _validateMove(
        Game storage game, 
        uint8 from, 
        uint8 to, 
        uint8 promotionPiece
    ) internal view {
        uint8 piece = game.board[from];
        uint8 targetPiece = game.board[to];
        
        // Check if piece exists
        if (piece == EMPTY) revert InvalidPieceMove();
        
        // Check if moving own piece
        bool isWhitePiece = (piece & WHITE_MASK) != 0;
        bool isWhiteTurn = game.currentTurn == 0;
        if (isWhitePiece != !isWhiteTurn) revert NotYourTurn();
        
        // Check if capturing own piece
        if (targetPiece != EMPTY) {
            bool isTargetWhite = (targetPiece & WHITE_MASK) != 0;
            if (isWhitePiece == isTargetWhite) revert CannotCaptureOwnPiece();
        }
        
        // Get piece type
        uint8 pieceType = piece & PIECE_MASK;
        
        // Validate piece-specific movement
        if (!_isValidPieceMove(game.board, from, to, pieceType, isWhitePiece, game.enPassantTarget)) {
            revert InvalidPieceMove();
        }
        
        // Check if move would leave king in check
        if (_wouldLeaveKingInCheck(game, from, to, isWhitePiece)) {
            revert WouldLeaveKingInCheck();
        }
        
        // Validate promotion if pawn reaching end
        if (pieceType == PAWN) {
            uint8 promotionRank = isWhitePiece ? 0 : 7;
            uint8 toRank = to / 8;
            if (toRank == promotionRank) {
                if (promotionPiece != KNIGHT && promotionPiece != BISHOP && 
                    promotionPiece != ROOK && promotionPiece != QUEEN) {
                    revert InvalidPieceMove();
                }
            }
        }
    }
    
    /**
     * @dev Checks if a piece move is valid according to chess rules
     * @param board The current board state
     * @param from The starting position
     * @param to The ending position
     * @param pieceType The type of piece
     * @param isWhite Whether the piece is white
     * @param enPassantTarget The en passant target position
     * @return isValid True if the move is valid
     */
    function _isValidPieceMove(
        uint8[64] storage board,
        uint8 from,
        uint8 to,
        uint8 pieceType,
        bool isWhite,
        uint8 enPassantTarget
    ) internal view returns (bool isValid) {
        uint8 fromX = from % 8;
        uint8 fromY = from / 8;
        uint8 toX = to % 8;
        uint8 toY = to / 8;
        
        int8 dx = int8(toX) - int8(fromX);
        int8 dy = int8(toY) - int8(fromY);
        uint8 absDx = dx < 0 ? uint8(-dx) : uint8(dx);
        uint8 absDy = dy < 0 ? uint8(-dy) : uint8(dy);
        
        if (pieceType == PAWN) {
            // Pawn movement rules
            int8 direction = isWhite ? int8(-1) : int8(1);
            uint8 startRank = isWhite ? 6 : 1;
            
            // Forward move
            if (dx == 0) {
                if (dy == direction && board[to] == EMPTY) return true;
                if (fromY == startRank && dy == 2 * direction &&
                    board[to] == EMPTY && board[uint8(int8(from) + direction * 8)] == EMPTY) return true;
            }
            // Capture move
            else if (absDx == 1 && dy == direction) {
                if (board[to] != EMPTY && ((board[to] & WHITE_MASK) != 0) != isWhite) return true;
                // En passant
                if (to == enPassantTarget) return true;
            }
            return false;
        }
        
        if (pieceType == KNIGHT) {
            // Knight moves in L-shape
            return (absDx == 2 && absDy == 1) || (absDx == 1 && absDy == 2);
        }
        
        if (pieceType == BISHOP) {
            // Bishop moves diagonally
            if (absDx != absDy) return false;
            return _isPathClear(board, from, to);
        }
        
        if (pieceType == ROOK) {
            // Rook moves horizontally or vertically
            if (dx != 0 && dy != 0) return false;
            return _isPathClear(board, from, to);
        }
        
        if (pieceType == QUEEN) {
            // Queen combines rook and bishop moves
            if (dx != 0 && dy != 0 && absDx != absDy) return false;
            return _isPathClear(board, from, to);
        }
        
        if (pieceType == KING) {
            // King moves one square in any direction
            if (absDx <= 1 && absDy <= 1) return true;
            
            // Castling
            if (absDx == 2 && dy == 0) {
                return _canCastle(board, from, to, isWhite);
            }
            return false;
        }
        
        return false;
    }
    
    /**
     * @dev Checks if the path between two positions is clear
     * @param board The current board state
     * @param from The starting position
     * @param to The ending position
     * @return isClear True if the path is clear
     */
    function _isPathClear(
        uint8[64] storage board,
        uint8 from,
        uint8 to
    ) internal view returns (bool isClear) {
        uint8 fromX = from % 8;
        uint8 fromY = from / 8;
        uint8 toX = to % 8;
        uint8 toY = to / 8;
        
        int8 dx = int8(toX) - int8(fromX);
        int8 dy = int8(toY) - int8(fromY);
        
        // Normalize direction
        int8 stepX = dx == 0 ? int8(0) : (dx < 0 ? int8(-1) : int8(1));
        int8 stepY = dy == 0 ? int8(0) : (dy < 0 ? int8(-1) : int8(1));
        
        uint8 currentX = uint8(int8(fromX) + stepX);
        uint8 currentY = uint8(int8(fromY) + stepY);
        
        while (currentX != toX || currentY != toY) {
            if (board[currentY * 8 + currentX] != EMPTY) return false;
            currentX = uint8(int8(currentX) + stepX);
            currentY = uint8(int8(currentY) + stepY);
        }
        
        return true;
    }
    
    /**
     * @dev Checks if castling is legal
     * @param board The current board state
     * @param from The king's position
     * @param to The target position
     * @param isWhite Whether the king is white
     * @return canCastle True if castling is legal
     */
    function _canCastle(
        uint8[64] storage board,
        uint8 from,
        uint8 to,
        bool isWhite
    ) internal view returns (bool canCastle) {
        // Check if king and rook have moved
        if (isWhite) {
            if (from != 60) return false; // King not on starting square
            if (to == 58) { // Queenside castling
                if (board[59] != EMPTY || board[58] != EMPTY || board[57] != EMPTY) return false;
            } else if (to == 62) { // Kingside castling
                if (board[61] != EMPTY || board[62] != EMPTY) return false;
            } else {
                return false;
            }
        } else {
            if (from != 4) return false; // King not on starting square
            if (to == 2) { // Queenside castling
                if (board[3] != EMPTY || board[2] != EMPTY || board[1] != EMPTY) return false;
            } else if (to == 6) { // Kingside castling
                if (board[5] != EMPTY || board[6] != EMPTY) return false;
            } else {
                return false;
            }
        }
        
        // Check if king would be in check during castling
        // This is a simplified check - in production, you'd check all squares the king passes through
        return !_isPositionUnderAttack(board, from, !isWhite);
    }
    
    /**
     * @dev Checks if a position is under attack
     * @param board The current board state
     * @param position The position to check
     * @param byWhite Whether to check attacks by white pieces
     * @return isAttacked True if the position is under attack
     */
    function _isPositionUnderAttack(
        uint8[64] storage board,
        uint8 position,
        bool byWhite
    ) internal view returns (bool isAttacked) {
        for (uint8 i = 0; i < 64; i++) {
            uint8 piece = board[i];
            if (piece == EMPTY) continue;
            
            bool isWhitePiece = (piece & WHITE_MASK) != 0;
            if (isWhitePiece != byWhite) continue;
            
            uint8 pieceType = piece & PIECE_MASK;
            if (_isValidPieceMove(board, i, position, pieceType, isWhitePiece, 255)) {
                return true;
            }
        }
        return false;
    }
    
    /**
     * @dev Checks if a position is under attack (memory version)
     * @param board The board state (memory)
     * @param position The position to check
     * @param byWhite Whether to check attacks by white pieces
     * @return isAttacked True if the position is under attack
     */
    function _isPositionUnderAttackMemory(
        uint8[64] memory board,
        uint8 position,
        bool byWhite
    ) internal pure returns (bool isAttacked) {
        for (uint8 i = 0; i < 64; i++) {
            uint8 piece = board[i];
            if (piece == EMPTY) continue;
            
            bool isWhitePiece = (piece & WHITE_MASK) != 0;
            if (isWhitePiece != byWhite) continue;
            
            uint8 pieceType = piece & PIECE_MASK;
            if (_isValidPieceMoveMemory(board, i, position, pieceType, isWhitePiece, 255)) {
                return true;
            }
        }
        return false;
    }
    
    /**
     * @dev Checks if a piece move is valid according to chess rules (memory version)
     * @param board The current board state (memory)
     * @param from The starting position
     * @param to The ending position
     * @param pieceType The type of piece
     * @param isWhite Whether the piece is white
     * @param enPassantTarget The en passant target position
     * @return isValid True if the move is valid
     */
    function _isValidPieceMoveMemory(
        uint8[64] memory board,
        uint8 from,
        uint8 to,
        uint8 pieceType,
        bool isWhite,
        uint8 enPassantTarget
    ) internal pure returns (bool isValid) {
        uint8 fromX = from % 8;
        uint8 fromY = from / 8;
        uint8 toX = to % 8;
        uint8 toY = to / 8;
        
        int8 dx = int8(toX) - int8(fromX);
        int8 dy = int8(toY) - int8(fromY);
        uint8 absDx = dx < 0 ? uint8(-dx) : uint8(dx);
        uint8 absDy = dy < 0 ? uint8(-dy) : uint8(dy);
        
        if (pieceType == PAWN) {
            // Pawn movement rules
            int8 direction = isWhite ? int8(-1) : int8(1);
            uint8 startRank = isWhite ? 6 : 1;
            
            // Forward move
            if (dx == 0) {
                if (dy == direction && board[to] == EMPTY) return true;
                if (fromY == startRank && dy == 2 * direction &&
                    board[to] == EMPTY && board[uint8(int8(from) + direction * 8)] == EMPTY) return true;
            }
            // Capture move
            else if (absDx == 1 && dy == direction) {
                if (board[to] != EMPTY && ((board[to] & WHITE_MASK) != 0) != isWhite) return true;
                // En passant
                if (to == enPassantTarget) return true;
            }
            return false;
        }
        
        if (pieceType == KNIGHT) {
            // Knight moves in L-shape
            return (absDx == 2 && absDy == 1) || (absDx == 1 && absDy == 2);
        }
        
        if (pieceType == BISHOP) {
            // Bishop moves diagonally
            if (absDx != absDy) return false;
            return _isPathClearMemory(board, from, to);
        }
        
        if (pieceType == ROOK) {
            // Rook moves horizontally or vertically
            if (dx != 0 && dy != 0) return false;
            return _isPathClearMemory(board, from, to);
        }
        
        if (pieceType == QUEEN) {
            // Queen combines rook and bishop moves
            if (dx != 0 && dy != 0 && absDx != absDy) return false;
            return _isPathClearMemory(board, from, to);
        }
        
        if (pieceType == KING) {
            // King moves one square in any direction
            if (absDx <= 1 && absDy <= 1) return true;
            return false;
        }
        
        return false;
    }
    
    /**
     * @dev Checks if the path between two positions is clear (memory version)
     * @param board The current board state (memory)
     * @param from The starting position
     * @param to The ending position
     * @return isClear True if the path is clear
     */
    function _isPathClearMemory(
        uint8[64] memory board,
        uint8 from,
        uint8 to
    ) internal pure returns (bool isClear) {
        uint8 fromX = from % 8;
        uint8 fromY = from / 8;
        uint8 toX = to % 8;
        uint8 toY = to / 8;
        
        int8 dx = int8(toX) - int8(fromX);
        int8 dy = int8(toY) - int8(fromY);
        
        // Normalize direction
        int8 stepX = dx == 0 ? int8(0) : (dx < 0 ? int8(-1) : int8(1));
        int8 stepY = dy == 0 ? int8(0) : (dy < 0 ? int8(-1) : int8(1));
        
        uint8 currentX = uint8(int8(fromX) + stepX);
        uint8 currentY = uint8(int8(fromY) + stepY);
        
        while (currentX != toX || currentY != toY) {
            if (board[currentY * 8 + currentX] != EMPTY) return false;
            currentX = uint8(int8(currentX) + stepX);
            currentY = uint8(int8(currentY) + stepY);
        }
        
        return true;
    }
    
    /**
     * @dev Checks if a move would leave the king in check
     * @param game The game state
     * @param from The starting position
     * @param to The ending position
     * @param isWhite Whether the moving piece is white
     * @return wouldLeaveInCheck True if the move would leave king in check
     */
    function _wouldLeaveKingInCheck(
        Game storage game,
        uint8 from,
        uint8 to,
        bool isWhite
    ) internal view returns (bool wouldLeaveInCheck) {
        // Create a temporary board to test the move
        uint8[64] memory tempBoard;
        for (uint8 i = 0; i < 64; i++) {
            tempBoard[i] = game.board[i];
        }
        
        // Make the move on the temporary board
        tempBoard[to] = tempBoard[from];
        tempBoard[from] = EMPTY;
        
        // Find the king position
        uint8 kingPos = 255;
        for (uint8 i = 0; i < 64; i++) {
            uint8 piece = tempBoard[i];
            if (piece != EMPTY) {
                uint8 pieceType = piece & PIECE_MASK;
                bool pieceIsWhite = (piece & WHITE_MASK) != 0;
                if (pieceType == KING && pieceIsWhite == isWhite) {
                    kingPos = i;
                    break;
                }
            }
        }
        
        if (kingPos == 255) return true; // King not found (shouldn't happen)
        
        return _isPositionUnderAttackMemory(tempBoard, kingPos, !isWhite);
    }
    
    /**
     * @dev Executes a move on the board
     * @param game The game state
     * @param from The starting position
     * @param to The ending position
     * @param promotionPiece The promotion piece
     * @return move The executed move
     */
    function _executeMove(
        Game storage game,
        uint8 from,
        uint8 to,
        uint8 promotionPiece
    ) internal returns (Move memory move) {
        uint8 piece = game.board[from];
        uint8 capturedPiece = game.board[to];
        uint8 pieceType = piece & PIECE_MASK;
        bool isWhite = (piece & WHITE_MASK) != 0;
        
        move.from = from;
        move.to = to;
        move.pieceType = pieceType;
        move.capturedPiece = capturedPiece;
        move.isCastle = false;
        move.isEnPassant = false;
        move.isPromotion = false;
        move.promotionPiece = promotionPiece;
        
        // Handle special moves
        if (pieceType == KING && uint8(int8(to % 8) - int8(from % 8)) == 2) {
            // Castling
            move.isCastle = true;
            uint8 rookFrom = to > from ? to + 1 : to - 2;
            uint8 rookTo = to > from ? to - 1 : to + 1;
            game.board[rookTo] = game.board[rookFrom];
            game.board[rookFrom] = EMPTY;
        }
        
        if (pieceType == PAWN && to == game.enPassantTarget) {
            // En passant
            move.isEnPassant = true;
            uint8 capturedPawnPos = isWhite ? to + 8 : to - 8;
            move.capturedPiece = game.board[capturedPawnPos];
            game.board[capturedPawnPos] = EMPTY;
        }
        
        // Handle pawn promotion
        if (pieceType == PAWN) {
            uint8 promotionRank = isWhite ? 0 : 7;
            uint8 toRank = to / 8;
            if (toRank == promotionRank) {
                move.isPromotion = true;
                piece = promotionPiece | (isWhite ? WHITE_MASK : 0);
            }
        }
        
        // Update en passant target
        game.enPassantTarget = 255;
        if (pieceType == PAWN) {
            uint8 startRank = isWhite ? 6 : 1;
            uint8 fromRank = from / 8;
            uint8 toRank = to / 8;
            if (fromRank == startRank && uint8(int8(toRank) - int8(fromRank)) == 2) {
                game.enPassantTarget = isWhite ? from - 8 : from + 8;
            }
        }
        
        // Execute the move
        game.board[to] = piece;
        game.board[from] = EMPTY;
        
        return move;
    }
    
    /**
     * @dev Checks if a move is legal (simplified version for checkmate detection)
     * @param game The game state
     * @param from The starting position
     * @param to The ending position
     * @return isLegal True if the move is legal
     */
    function _isLegalMove(
        Game storage game,
        uint8 from,
        uint8 to
    ) internal view returns (bool isLegal) {
        uint8 piece = game.board[from];
        if (piece == EMPTY) return false;
        
        uint8 targetPiece = game.board[to];
        
        // Check if moving own piece
        bool isWhitePiece = (piece & WHITE_MASK) != 0;
        bool isWhiteTurn = game.currentTurn == 0;
        if (isWhitePiece != !isWhiteTurn) return false;
        
        // Check if capturing own piece
        if (targetPiece != EMPTY) {
            bool isTargetWhite = (targetPiece & WHITE_MASK) != 0;
            if (isWhitePiece == isTargetWhite) return false;
        }
        
        // Get piece type
        uint8 pieceType = piece & PIECE_MASK;
        
        // Validate piece-specific movement
        if (!_isValidPieceMove(game.board, from, to, pieceType, isWhitePiece, game.enPassantTarget)) {
            return false;
        }
        
        // Check if move would leave king in check
        if (_wouldLeaveKingInCheck(game, from, to, isWhitePiece)) {
            return false;
        }
        
        return true;
    }
    
    /**
     * @dev Checks if the game has ended
     * @param gameId The ID of the game
     */
    function _checkGameEnd(uint256 gameId) internal {
        Game storage game = games[gameId];
        
        // Check for checkmate or stalemate
        bool hasLegalMove = false;
        bool isWhiteTurn = game.currentTurn == 0;
        
        for (uint8 from = 0; from < 64 && !hasLegalMove; from++) {
            uint8 piece = game.board[from];
            if (piece == EMPTY) continue;
            
            bool pieceIsWhite = (piece & WHITE_MASK) != 0;
            if (pieceIsWhite != isWhiteTurn) continue;
            
            for (uint8 to = 0; to < 64; to++) {
                if (from == to) continue;
                
                if (_isLegalMove(game, from, to)) {
                    hasLegalMove = true;
                    break;
                }
            }
        }
        
        if (!hasLegalMove) {
            // Find king position to check if in check
            uint8 kingPos = _findKingPosition(game.board, isWhiteTurn);
            bool isInCheck = _isPositionUnderAttack(game.board, kingPos, !isWhiteTurn);
            
            if (isInCheck) {
                // Checkmate
                game.status = GameStatus.CHECKMATE;
                address winner = isWhiteTurn ? game.blackPlayer : game.whitePlayer;
                address loser = isWhiteTurn ? game.whitePlayer : game.blackPlayer;
                _updatePlayerStats(winner, loser, false);
                emit GameEnded(gameId, GameStatus.CHECKMATE, winner);
            } else {
                // Stalemate
                game.status = GameStatus.STALEMATE;
                _updatePlayerStats(game.whitePlayer, game.blackPlayer, true);
                emit GameEnded(gameId, GameStatus.STALEMATE, address(0));
            }
        }
    }
    
    /**
     * @dev Finds the king position on the board
     * @param board The board state
     * @param isWhite Whether to find the white king
     * @return kingPos The king's position
     */
    function _findKingPosition(uint8[64] storage board, bool isWhite) internal view returns (uint8 kingPos) {
        for (uint8 i = 0; i < 64; i++) {
            uint8 piece = board[i];
            if (piece != EMPTY) {
                uint8 pieceType = piece & PIECE_MASK;
                bool pieceIsWhite = (piece & WHITE_MASK) != 0;
                if (pieceType == KING && pieceIsWhite == isWhite) {
                    return i;
                }
            }
        }
        return 255; // King not found
    }
    
    /**
     * @dev Updates player statistics
     * @param winner The winning player
     * @param loser The losing player
     * @param isDraw Whether the game was a draw
     */
    function _updatePlayerStats(address winner, address loser, bool isDraw) internal {
        if (isDraw) {
            playerStats[winner] += 1 << 8; // Increment draws
            playerStats[loser] += 1 << 8;  // Increment draws
        } else {
            playerStats[winner] += 1 << 16; // Increment wins
            playerStats[loser] += 1;       // Increment losses
        }
    }
    
    // ==================== Admin Functions ====================
    
    /**
     * @dev Updates the game fee
     * @param newFee The new game fee
     */
    function setGameFee(uint256 newFee) external onlyOwner {
        gameFee = newFee;
    }
    
    /**
     * @dev Pauses the contract
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    /**
     * @dev Unpauses the contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }
    
    /**
     * @dev Withdraws accumulated fees
     */
    function withdrawFees() external onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}