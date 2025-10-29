import React, { useState, useEffect } from 'react';
import { useAccount, useChainId, useSwitchChain } from 'wagmi';
import { Toaster } from 'react-hot-toast';
import styled, { ThemeProvider, createGlobalStyle } from 'styled-components';
import { somniaTestnet, isCorrectNetwork, getNetworkName, addSomniaTestnetToWallet } from './wagmi';
import { Header, Footer, LandingPage, GameLobby, ChessBoard, Leaderboard, GameInfo } from './components';
import useChessContract from './hooks/useChessContract';
import toast from 'react-hot-toast';

// Extend DefaultTheme to include custom properties
declare module 'styled-components' {
  export interface DefaultTheme {
    colors: {
      primary: string;
      secondary: string;
      background: string;
      surface: string;
      accent: string;
      text: string;
      textSecondary: string;
      success: string;
      warning: string;
      error: string;
    };
    fonts: {
      primary: string;
    };
  }
}

// Halloween theme colors
const theme = {
  colors: {
    primary: '#ff6b35', // Pumpkin orange
    secondary: '#8b0000', // Vampire red
    background: '#0a0a15', // Graveyard dark
    surface: '#1a1a2e', // Slightly lighter dark
    accent: '#ff8800', // Bright orange
    text: '#ffffff',
    textSecondary: '#cccccc',
    success: '#00ff00', // Ghost green
    warning: '#ffa500', // Pumpkin orange
    error: '#ff0000', // Blood red
  },
  fonts: {
    primary: "'Creepster', cursive, sans-serif",
  },
} as const;

const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: ${props => props.theme.fonts.primary};
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
    overflow-x: hidden;
  }

  ::-webkit-scrollbar {
    width: 8px;
  }

  ::-webkit-scrollbar-track {
    background: ${props => props.theme.colors.surface};
  }

  ::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.primary};
    border-radius: 4px;
  }
`;

const AppContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #0a0a15 0%, #1a0f1f 100%);
`;

const MainContent = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
`;

type Page = 'landing' | 'lobby' | 'game' | 'leaderboard';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [gameId, setGameId] = useState<string | null>(null);
  const [currentGameId, setCurrentGameId] = useState<string | null>(null);
  
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();
  
  const {
    createGame,
    joinGame,
    makeMove,
    resign,
    offerDraw,
    activeGames,
    getAllActiveGames,
    leaderboard,
    loading,
    error,
    isTransactionPending,
  } = useChessContract();

  // Check network and show warning if wrong network (only once when connection changes)
  useEffect(() => {
    console.log('Network check - isConnected:', isConnected, 'chainId:', chainId);
    if (isConnected && chainId && !isCorrectNetwork(chainId)) {
      // Only show the toast if we haven't shown it recently for this network
      const lastWarningKey = `network-warning-${chainId}`;
      const lastWarning = localStorage.getItem(lastWarningKey);
      const now = Date.now();
      
      // Only show warning if we haven't shown it in the last 30 seconds
      if (!lastWarning || (now - parseInt(lastWarning)) > 30000) {
        toast.error(`Please switch to Somnia Testnet. Current network: ${getNetworkName(chainId)}`);
        localStorage.setItem(lastWarningKey, now.toString());
      }
    }
  }, [isConnected, chainId]);

  // Handle network switching
  const handleSwitchNetwork = async () => {
    try {
      // Try to switch using wagmi's switchChain
      await switchChain({ chainId: somniaTestnet.id });
      toast.success('Switched to Somnia Testnet');
    } catch (error: any) {
      // If the chain is not added to the wallet, add it first
      if (error.code === 4902) {
        try {
          await addSomniaTestnetToWallet();
          // Try switching again after adding
          await switchChain({ chainId: somniaTestnet.id });
          toast.success('Added and switched to Somnia Testnet');
        } catch (addError) {
          toast.error('Failed to add Somnia Testnet to your wallet');
          console.error('Add network error:', addError);
        }
      } else {
        toast.error('Failed to switch network');
        console.error('Network switch error:', error);
      }
    }
  };

  // Navigation handlers
  const navigateTo = (page: Page, gameId?: string) => {
    console.log('Navigation attempt - isConnected:', isConnected, 'chainId:', chainId, 'isCorrectNetwork:', chainId ? isCorrectNetwork(chainId) : 'No chainId');
    
    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }
    
    if (chainId && !isCorrectNetwork(chainId)) {
      // Auto-switch to Somnia Testnet instead of just showing an error
      handleSwitchNetwork();
      return;
    }

    setCurrentPage(page);
    if (gameId) {
      setGameId(gameId);
      setCurrentGameId(gameId);
    }
  };

  // Game handlers
  const handleCreateGame = async (betAmount: string): Promise<string> => {
    try {
      const newGameId = await createGame(betAmount);
      toast.success('Game created successfully!');
      navigateTo('game', newGameId);
      return newGameId;
    } catch (error) {
      toast.error('Failed to create game');
      console.error('Create game error:', error);
      throw error;
    }
  };

  const handleJoinGame = async (gameId: string) => {
    try {
      await joinGame(gameId, '0.01'); // Default bet amount
      toast.success('Joined game successfully!');
      navigateTo('game', gameId);
    } catch (error) {
      toast.error('Failed to join game');
      console.error('Join game error:', error);
    }
  };

  const handleRefreshGames = async () => {
    try {
      const games = await getAllActiveGames();
      return games;
    } catch (error) {
      console.error('Error refreshing games:', error);
      return [];
    }
  };

  const handleRefreshLeaderboard = async (filter: 'all' | 'weekly' | 'monthly') => {
    // This would typically refresh the leaderboard with filter
    return leaderboard;
  };

  const handleMove = async (from: [number, number], to: [number, number]) => {
    if (!currentGameId) return;
    
    try {
      await makeMove(currentGameId, from[0], from[1], to[0], to[1]);
      toast.success('Move made successfully!');
    } catch (error) {
      toast.error('Failed to make move');
      console.error('Move error:', error);
    }
  };

  const handleResign = async () => {
    if (!currentGameId) return;
    
    try {
      await resign(currentGameId);
      toast.success('Resigned from game');
      navigateTo('lobby');
    } catch (error) {
      toast.error('Failed to resign');
      console.error('Resign error:', error);
    }
  };

  const handleOfferDraw = async () => {
    if (!currentGameId) return;
    
    try {
      await offerDraw(currentGameId);
      toast.success('Draw offered');
    } catch (error) {
      toast.error('Failed to offer draw');
      console.error('Draw offer error:', error);
    }
  };

  const handleRematch = () => {
    toast.success('Rematch requested!');
    // Implementation would depend on your contract
  };

  // Get network status
  const getNetworkStatus = (): 'connected' | 'disconnected' | 'wrong' => {
    if (!isConnected) return 'disconnected';
    if (!chainId) return 'disconnected';
    return isCorrectNetwork(chainId) ? 'connected' : 'wrong';
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'landing':
        return (
          <LandingPage
            onPlayNow={() => navigateTo('lobby')}
            onViewLeaderboard={() => navigateTo('leaderboard')}
            isConnected={isConnected}
          />
        );
      case 'lobby':
        return (
          <GameLobby
            onCreateGame={handleCreateGame}
            onJoinGame={handleJoinGame}
            onRefreshGames={handleRefreshGames}
            userAddress={address}
          />
        );
      case 'game':
        return (
          <div style={{ display: 'flex', gap: '20px', width: '100%', maxWidth: '1400px' }}>
            <div style={{ flex: 2 }}>
              <ChessBoard
                onMove={handleMove}
              />
            </div>
            <div style={{ flex: 1 }}>
              <GameInfo
                currentPlayer="white"
                gameStatus="active"
                moveHistory={[]}
                whiteTime={600}
                blackTime={600}
                capturedWhite={[]}
                capturedBlack={[]}
                onResign={handleResign}
                onOfferDraw={handleOfferDraw}
                onRematch={handleRematch}
                isUserTurn={true}
                gameStats={{
                  totalMoves: 0,
                  whiteCaptures: 0,
                  blackCaptures: 0,
                  gameTime: "0:00"
                }}
              />
            </div>
          </div>
        );
      case 'leaderboard':
        return (
          <Leaderboard
            onRefreshLeaderboard={handleRefreshLeaderboard}
            userAddress={address}
          />
        );
      default:
        return (
          <LandingPage
            onPlayNow={() => navigateTo('lobby')}
            onViewLeaderboard={() => navigateTo('leaderboard')}
            isConnected={isConnected}
          />
        );
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <AppContainer>
        <Header
          currentPage={currentPage}
          onNavigate={(page: string) => navigateTo(page as Page)}
          networkStatus={getNetworkStatus()}
          currentNetwork={chainId ? getNetworkName(chainId) : 'Unknown'}
          isConnected={isConnected}
          address={address}
        />
        <MainContent>
          {loading && (
            <div style={{ 
              position: 'fixed', 
              top: '50%', 
              left: '50%', 
              transform: 'translate(-50%, -50%)',
              background: 'rgba(0, 0, 0, 0.8)',
              color: '#ffa500',
              padding: '2rem',
              borderRadius: '10px',
              zIndex: 1000
            }}>
              Loading...
            </div>
          )}
          
          {error && (
            <div style={{ 
              position: 'fixed', 
              top: '20px', 
              right: '20px',
              background: 'rgba(255, 0, 0, 0.8)',
              color: '#ffffff',
              padding: '1rem',
              borderRadius: '8px',
              zIndex: 1000,
              maxWidth: '300px'
            }}>
              Error: {error}
            </div>
          )}
          
          {renderCurrentPage()}
        </MainContent>
        <Footer
          networkStatus={getNetworkStatus()}
          currentNetwork={chainId ? getNetworkName(chainId) : 'Unknown'}
        />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: theme.colors.surface,
              color: theme.colors.text,
              border: `1px solid ${theme.colors.primary}`,
            },
            success: {
              style: {
                background: theme.colors.success,
                color: theme.colors.background,
              },
            },
            error: {
              style: {
                background: theme.colors.error,
                color: theme.colors.text,
              },
            },
          }}
        />
      </AppContainer>
    </ThemeProvider>
  );
}

export default App;