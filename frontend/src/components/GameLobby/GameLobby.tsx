import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const LobbyContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #1a0033 0%, #330066 50%, #4b0082 100%);
  color: #ffa500;
  font-family: 'Creepster', cursive;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const Title = styled.h1`
  font-size: 4rem;
  text-align: center;
  margin-bottom: 2rem;
  text-shadow: 3px 3px 6px rgba(255, 107, 53, 0.7);
  animation: glow 2s ease-in-out infinite alternate;

  @keyframes glow {
    from { text-shadow: 3px 3px 6px rgba(255, 107, 53, 0.7); }
    to { text-shadow: 3px 3px 20px rgba(255, 107, 53, 1), 0 0 30px rgba(255, 107, 53, 0.8); }
  }
`;

const GameSection = styled.div`
  background: rgba(0, 0, 0, 0.7);
  border: 2px solid #ff6b35;
  border-radius: 15px;
  padding: 2rem;
  margin: 1rem 0;
  width: 100%;
  max-width: 600px;
  box-shadow: 0 0 20px rgba(255, 107, 53, 0.5);
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  margin-bottom: 1.5rem;
  color: #ff8c00;
  text-align: center;
`;

const Button = styled.button`
  background: linear-gradient(45deg, #ff6b35, #ff8c00);
  color: #0a0a15;
  border: none;
  padding: 1rem 2rem;
  font-size: 1.2rem;
  font-family: 'Creepster', cursive;
  border-radius: 10px;
  cursor: pointer;
  margin: 0.5rem;
  transition: all 0.3s ease;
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

const Input = styled.input`
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid #ff6b35;
  color: #ffa500;
  padding: 0.8rem;
  font-size: 1rem;
  border-radius: 8px;
  margin: 0.5rem 0;
  width: 100%;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: #ff8c00;
    box-shadow: 0 0 10px rgba(255, 140, 0, 0.5);
  }

  &::placeholder {
    color: rgba(255, 165, 0, 0.5);
  }
`;

const GameList = styled.div`
  max-height: 300px;
  overflow-y: auto;
  margin: 1rem 0;
`;

const GameItem = styled.div`
  background: rgba(255, 107, 53, 0.1);
  border: 1px solid #ff6b35;
  border-radius: 8px;
  padding: 1rem;
  margin: 0.5rem 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 107, 53, 0.2);
    transform: translateX(5px);
  }
`;

const GameInfo = styled.div`
  flex: 1;
`;

const GameId = styled.div`
  font-size: 1.2rem;
  color: #ffa500;
  margin-bottom: 0.5rem;
`;

const GameDetails = styled.div`
  font-size: 0.9rem;
  color: rgba(255, 165, 0, 0.8);
`;

const StatusIndicator = styled.div<{ status: 'waiting' | 'active' | 'completed' }>`
  padding: 0.3rem 0.8rem;
  border-radius: 15px;
  font-size: 0.8rem;
  font-weight: bold;
  text-transform: uppercase;
  
  ${props => {
    switch (props.status) {
      case 'waiting':
        return `
          background: #ffa500;
          color: #0a0a15;
        `;
      case 'active':
        return `
          background: #00ff00;
          color: #0a0a15;
        `;
      case 'completed':
        return `
          background: #8b0000;
          color: #ffa500;
        `;
      default:
        return '';
    }
  }}
`;

const LoadingSpinner = styled.div`
  border: 4px solid rgba(255, 107, 53, 0.3);
  border-top: 4px solid #ff6b35;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 2rem auto;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ErrorMessage = styled.div`
  background: rgba(139, 0, 0, 0.8);
  border: 2px solid #8b0000;
  color: #ffa500;
  padding: 1rem;
  border-radius: 8px;
  margin: 1rem 0;
  text-align: center;
`;

const SuccessMessage = styled.div`
  background: rgba(0, 255, 0, 0.2);
  border: 2px solid #00ff00;
  color: #ffa500;
  padding: 1rem;
  border-radius: 8px;
  margin: 1rem 0;
  text-align: center;
`;

interface Game {
  id: string;
  creator: string;
  opponent?: string;
  status: 'waiting' | 'active' | 'completed';
  betAmount: string;
  createdAt: Date;
}

interface GameLobbyProps {
  onCreateGame?: (betAmount: string) => Promise<string>;
  onJoinGame?: (gameId: string) => Promise<void>;
  onRefreshGames?: () => Promise<Game[]>;
  userAddress?: string;
}

const GameLobby: React.FC<GameLobbyProps> = ({
  onCreateGame,
  onJoinGame,
  onRefreshGames,
  userAddress
}) => {
  const [betAmount, setBetAmount] = useState('0.01');
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load available games
  const loadGames = async () => {
    if (!onRefreshGames) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const gameList = await onRefreshGames();
      setGames(gameList);
    } catch (err) {
      setError('Failed to load games. Please try again.');
      console.error('Error loading games:', err);
    } finally {
      setLoading(false);
    }
  };

  // Create new game
  const handleCreateGame = async () => {
    if (!onCreateGame) return;
    
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      const gameId = await onCreateGame(betAmount);
      setSuccess(`Game created successfully! Game ID: ${gameId}`);
      await loadGames(); // Refresh game list
    } catch (err) {
      setError('Failed to create game. Please try again.');
      console.error('Error creating game:', err);
    } finally {
      setLoading(false);
    }
  };

  // Join existing game
  const handleJoinGame = async (gameId: string) => {
    if (!onJoinGame) return;
    
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      await onJoinGame(gameId);
      setSuccess(`Successfully joined game ${gameId}!`);
      await loadGames(); // Refresh game list
    } catch (err) {
      setError('Failed to join game. Please try again.');
      console.error('Error joining game:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load games on component mount
  useEffect(() => {
    loadGames();
  }, [onRefreshGames]);

  return (
    <LobbyContainer>
      <Title>🎃 Halloween Chess Arena 🦇</Title>
      
      {userAddress && (
        <GameSection>
          <SectionTitle>Welcome, Summoner</SectionTitle>
          <p>Connected: {userAddress.slice(0, 6)}...{userAddress.slice(-4)}</p>
        </GameSection>
      )}

      <GameSection>
        <SectionTitle>Create New Game</SectionTitle>
        <Input
          type="number"
          placeholder="Bet Amount (ETH)"
          value={betAmount}
          onChange={(e) => setBetAmount(e.target.value)}
          min="0.001"
          step="0.001"
        />
        <Button 
          onClick={handleCreateGame}
          disabled={loading || !userAddress}
        >
          {loading ? <LoadingSpinner /> : '⚔️ Create Battle'}
        </Button>
      </GameSection>

      <GameSection>
        <SectionTitle>Active Games</SectionTitle>
        <Button onClick={loadGames} disabled={loading}>
          🔄 Refresh Games
        </Button>
        
        {loading && <LoadingSpinner />}
        
        {error && <ErrorMessage>{error}</ErrorMessage>}
        {success && <SuccessMessage>{success}</SuccessMessage>}
        
        <GameList>
          {games.map((game) => (
            <GameItem key={game.id}>
              <GameInfo>
                <GameId>Game #{game.id}</GameId>
                <GameDetails>
                  Creator: {game.creator.slice(0, 6)}...{game.creator.slice(-4)}<br />
                  Bet: {game.betAmount} ETH<br />
                  {game.opponent ? (
                    <>Opponent: {game.opponent.slice(0, 6)}...{game.opponent.slice(-4)}</>
                  ) : (
                    <>Waiting for opponent...</>
                  )}
                </GameDetails>
              </GameInfo>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <StatusIndicator status={game.status}>
                  {game.status}
                </StatusIndicator>
                {game.status === 'waiting' && (
                  <Button 
                    onClick={() => handleJoinGame(game.id)}
                    disabled={loading || !userAddress}
                  >
                    🎯 Join Game
                  </Button>
                )}
              </div>
            </GameItem>
          ))}
          
          {games.length === 0 && !loading && (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p>No active games found. Create a new game to start playing!</p>
            </div>
          )}
        </GameList>
      </GameSection>
    </LobbyContainer>
  );
};

export default GameLobby;