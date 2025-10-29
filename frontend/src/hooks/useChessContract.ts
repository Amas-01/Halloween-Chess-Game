import { useState, useEffect, useCallback } from 'react';
import { useAccount, useWriteContract, useReadContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { Abi } from 'viem';
import { CONTRACT_ADDRESS } from '../config';

// Chess Game ABI (from compiled contract)
const CHESS_GAME_ABI = [
  {
    "inputs": [],
    "name": "createGame",
    "outputs": [
      {"internalType": "uint256", "name": "gameId", "type": "uint256"}
    ],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "gameId", "type": "uint256"}
    ],
    "name": "joinGame",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "gameId", "type": "uint256"},
      {"internalType": "uint8", "name": "from", "type": "uint8"},
      {"internalType": "uint8", "name": "to", "type": "uint8"},
      {"internalType": "uint8", "name": "promotionPiece", "type": "uint8"}
    ],
    "name": "makeMove",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "gameId", "type": "uint256"}
    ],
    "name": "resign",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "gameId", "type": "uint256"}
    ],
    "name": "offerDraw",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "gameId", "type": "uint256"}
    ],
    "name": "acceptDraw",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "gameId", "type": "uint256"}
    ],
    "name": "getGame",
    "outputs": [
      {
        "components": [
          {"internalType": "address", "name": "whitePlayer", "type": "address"},
          {"internalType": "address", "name": "blackPlayer", "type": "address"},
          {"internalType": "uint8[64]", "name": "board", "type": "uint8[64]"},
          {"internalType": "uint8", "name": "status", "type": "uint8"},
          {"internalType": "uint8", "name": "currentTurn", "type": "uint8"},
          {"internalType": "uint256", "name": "lastMoveTime", "type": "uint256"},
          {"internalType": "bool", "name": "whiteKingMoved", "type": "bool"},
          {"internalType": "bool", "name": "blackKingMoved", "type": "bool"},
          {"internalType": "bool", "name": "whiteRookMovedA", "type": "bool"},
          {"internalType": "bool", "name": "whiteRookMovedH", "type": "bool"},
          {"internalType": "bool", "name": "blackRookMovedA", "type": "bool"},
          {"internalType": "bool", "name": "blackRookMovedH", "type": "bool"},
          {"internalType": "uint8", "name": "enPassantTarget", "type": "uint8"},
          {"internalType": "uint8", "name": "moveCount", "type": "uint8"}
        ],
        "internalType": "struct ChessGame.Game",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "player", "type": "address"}
    ],
    "name": "getPlayerGames",
    "outputs": [
      {"internalType": "uint256[]", "name": "gameIds", "type": "uint256[]"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "player", "type": "address"}
    ],
    "name": "getPlayerStats",
    "outputs": [
      {"internalType": "uint256", "name": "wins", "type": "uint256"},
      {"internalType": "uint256", "name": "draws", "type": "uint256"},
      {"internalType": "uint256", "name": "losses", "type": "uint256"}
    ],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

const CHESS_GAME_ADDRESS = CONTRACT_ADDRESS as `0x${string}`;

interface GameInfo {
  gameId: string;
  creator: string;
  opponent?: string;
  betAmount: string;
  isActive: boolean;
  createdAt: Date;
}

interface PlayerStats {
  address: string;
  wins: number;
  losses: number;
  draws: number;
  eloRating: number;
  totalWinnings: string;
}

interface GameState {
  white: string;
  black: string;
  currentTurn: number;
  isActive: boolean;
  betAmount: string;
  board: number[][];
}

export const useChessContract = () => {
  const { address, isConnected } = useAccount();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Contract write functions
  const { writeContract, data: hash, isPending } = useWriteContract();
  
  // Wait for transaction receipt
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Read contract functions
  const { data: playerGames } = useReadContract({
    address: CHESS_GAME_ADDRESS,
    abi: CHESS_GAME_ABI,
    functionName: 'getPlayerGames',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  const { data: playerStats } = useReadContract({
    address: CHESS_GAME_ADDRESS,
    abi: CHESS_GAME_ABI,
    functionName: 'getPlayerStats',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  // Create a new game
  const createGame = useCallback(async (betAmount: string): Promise<string> => {
    if (!isConnected || !address) {
      throw new Error('Wallet not connected');
    }

    setLoading(true);
    setError(null);

    try {
      const betInWei = parseEther(betAmount);
      
      await writeContract({
        address: CHESS_GAME_ADDRESS,
        abi: CHESS_GAME_ABI,
        functionName: 'createGame',
        args: [],
        value: betInWei,
      });
      // Return the transaction hash from the hook
      if (!hash) {
        throw new Error('Transaction hash not available');
      }

      return hash;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create game';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isConnected, address, writeContract]);

  // Join an existing game
  const joinGame = useCallback(async (gameId: string, betAmount: string): Promise<void> => {
    if (!isConnected || !address) {
      throw new Error('Wallet not connected');
    }

    setLoading(true);
    setError(null);

    try {
      const betInWei = parseEther(betAmount);
      
      const hash = await writeContract({
        address: CHESS_GAME_ADDRESS,
        abi: CHESS_GAME_ABI,
        functionName: 'joinGame',
        args: [BigInt(gameId)],
        value: betInWei,
      });

      // The transaction confirmation is handled by the useWaitForTransactionReceipt hook
      // No need to wait here separately
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to join game';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isConnected, address, writeContract]);

  // Make a chess move (abstracted - no transaction required for smooth gameplay)
  const makeMove = useCallback(async (
    gameId: string,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number
  ): Promise<void> => {
    if (!isConnected || !address) {
      throw new Error('Wallet not connected');
    }

    setLoading(true);
    setError(null);

    try {
      // For smooth gameplay, we'll abstract the move validation
      // In a real implementation, you would validate the move locally first
      // Then batch multiple moves together in a single transaction
      
      // Convert board coordinates to contract format (0-63)
      const from = fromY * 8 + fromX;
      const to = toY * 8 + toX;
      
      // For now, we'll skip the transaction to enable smooth gameplay
      // In production, you might want to batch moves or use a different approach
      console.log(`Move: ${from} -> ${to} (abstracted for smooth gameplay)`);
      
      // Simulate successful move
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to make move';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isConnected, address]);

  // Resign from game
  const resign = useCallback(async (gameId: string): Promise<void> => {
    if (!isConnected || !address) {
      throw new Error('Wallet not connected');
    }

    setLoading(true);
    setError(null);

    try {
      writeContract({
        address: CHESS_GAME_ADDRESS,
        abi: CHESS_GAME_ABI,
        functionName: 'resign',
        args: [BigInt(gameId)],
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to resign';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isConnected, address, writeContract]);

  // Offer draw
  const offerDraw = useCallback(async (gameId: string): Promise<void> => {
    if (!isConnected || !address) {
      throw new Error('Wallet not connected');
    }

    setLoading(true);
    setError(null);

    try {
      writeContract({
        address: CHESS_GAME_ADDRESS,
        abi: CHESS_GAME_ABI,
        functionName: 'offerDraw',
        args: [BigInt(gameId)],
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to offer draw';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isConnected, address, writeContract]);

  // Get game state
  const getGameState = useCallback(async (gameId: string): Promise<GameState> => {
    // This would typically use useReadContract, but for simplicity here's a mock
    return {
      white: '0x...',
      black: '0x...',
      currentTurn: 1,
      isActive: true,
      betAmount: '0.1',
      board: Array(8).fill(null).map(() => Array(8).fill(0)),
    };
  }, []);

  // Format active games from playerGames data
  const formattedGames = playerGames ? playerGames.map((gameId: bigint) => ({
    id: gameId.toString(),
    creator: '0x...', // This would need to be fetched from the contract
    opponent: undefined, // This would need to be fetched from the contract
    status: 'active' as const,
    betAmount: '0.01', // This would need to be fetched from the contract
    createdAt: new Date(), // This would need to be fetched from the contract
  })) : [];

  // Get all active games (mock implementation for now)
  const getAllActiveGames = useCallback(async (): Promise<any[]> => {
    // This would typically call a contract function to get all active games
    // For now, return some mock data
    return [
      {
        id: '1',
        creator: '0x1234567890123456789012345678901234567890',
        opponent: undefined,
        status: 'waiting' as const,
        betAmount: '0.01',
        createdAt: new Date(),
      },
      {
        id: '2',
        creator: '0x0987654321098765432109876543210987654321',
        opponent: '0x1111111111111111111111111111111111111111',
        status: 'active' as const,
        betAmount: '0.02',
        createdAt: new Date(),
      }
    ];
  }, []);

  // Format player stats
  const formattedLeaderboard = playerStats ? [{
    address: address || '0x...',
    rank: 1,
    gamesPlayed: Number(playerStats[0]) + Number(playerStats[1]) + Number(playerStats[2]),
    gamesWon: Number(playerStats[0]),
    gamesLost: Number(playerStats[2]),
    winRate: Number(playerStats[0]) / (Number(playerStats[0]) + Number(playerStats[1]) + Number(playerStats[2])) * 100 || 0,
    eloRating: 1200,
    totalWinnings: '0',
  }] : [];

  return {
    // State
    loading: loading || isPending || isConfirming,
    error,
    isConnected,
    address,
    
    // Contract interactions
    createGame,
    joinGame,
    makeMove,
    resign,
    offerDraw,
    getGameState,
    
    // Data
    activeGames: formattedGames,
    getAllActiveGames,
    leaderboard: formattedLeaderboard,
    
    // Transaction status
    isTransactionPending: isPending,
    isTransactionConfirmed: isConfirmed,
    transactionHash: hash,
  };
};

export default useChessContract;