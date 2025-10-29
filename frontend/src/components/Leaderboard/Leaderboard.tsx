import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

const LeaderboardContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a15 0%, #1a0033 50%, #2f0854 100%);
  color: #ffa500;
  font-family: 'Creepster', cursive;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const Title = styled.h1`
  font-size: 3.5rem;
  text-align: center;
  margin-bottom: 2rem;
  text-shadow: 3px 3px 6px rgba(255, 107, 53, 0.7);
  animation: flicker 3s ease-in-out infinite alternate;

  @keyframes flicker {
    0%, 18%, 22%, 25%, 53%, 57%, 100% {
      text-shadow: 
        0 0 4px #fff,
        0 0 11px #fff,
        0 0 19px #fff,
        0 0 40px #ff6b35,
        0 0 80px #ff6b35,
        0 0 90px #ff6b35,
        0 0 100px #ff6b35,
        0 0 150px #ff6b35;
    }
    20%, 24%, 55% {       
      text-shadow: none;
    }
  }
`;

const LeaderboardTable = styled.div`
  background: rgba(0, 0, 0, 0.8);
  border: 2px solid #ff6b35;
  border-radius: 15px;
  padding: 2rem;
  width: 100%;
  max-width: 800px;
  box-shadow: 0 0 30px rgba(255, 107, 53, 0.5);
  overflow: hidden;
`;

const TableHeader = styled.div`
  display: grid;
  grid-template-columns: 80px 1fr 150px 150px 150px;
  gap: 1rem;
  padding: 1rem;
  background: linear-gradient(45deg, #ff6b35, #ff8c00);
  color: #0a0a15;
  font-weight: bold;
  font-size: 1.2rem;
  border-bottom: 2px solid #ff6b35;
`;

const TableRow = styled.div<{ isCurrentUser?: boolean }>`
  display: grid;
  grid-template-columns: 80px 1fr 150px 150px 150px;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid rgba(255, 107, 53, 0.3);
  transition: all 0.3s ease;
  background: ${props => props.isCurrentUser ? 'rgba(255, 107, 53, 0.2)' : 'transparent'};

  &:hover {
    background: rgba(255, 107, 53, 0.1);
    transform: translateX(5px);
  }
`;

const Rank = styled.div<{ rank: number }>`
  font-size: 1.5rem;
  font-weight: bold;
  text-align: center;
  color: ${props => {
    switch (props.rank) {
      case 1: return '#ffd700'; // Gold
      case 2: return '#c0c0c0'; // Silver
      case 3: return '#cd7f32'; // Bronze
      default: return '#ffa500';
    }
  }};
  text-shadow: 0 0 10px currentColor;
`;

const PlayerAddress = styled.div`
  font-family: 'Courier New', monospace;
  font-size: 1rem;
  color: #ff8c00;
  word-break: break-all;
`;

const StatValue = styled.div`
  font-size: 1.1rem;
  text-align: center;
  color: #ffa500;
`;

const LoadingSpinner = styled.div`
  border: 4px solid rgba(255, 107, 53, 0.3);
  border-top: 4px solid #ff6b35;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin: 3rem auto;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const ErrorMessage = styled.div`
  background: rgba(139, 0, 0, 0.8);
  border: 2px solid #8b0000;
  color: #ffa500;
  padding: 1.5rem;
  border-radius: 10px;
  margin: 2rem 0;
  text-align: center;
  font-size: 1.2rem;
`;

const RefreshButton = styled.button`
  background: linear-gradient(45deg, #ff6b35, #ff8c00);
  color: #0a0a15;
  border: none;
  padding: 1rem 2rem;
  font-size: 1.2rem;
  font-family: 'Creepster', cursive;
  border-radius: 10px;
  cursor: pointer;
  margin: 1rem 0;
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

const FilterTabs = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  justify-content: center;
  flex-wrap: wrap;
`;

const FilterTab = styled.button<{ active: boolean }>`
  background: ${props => props.active ? '#ff6b35' : 'rgba(255, 107, 53, 0.2)'};
  color: ${props => props.active ? '#0a0a15' : '#ffa500'};
  border: 2px solid #ff6b35;
  padding: 0.8rem 1.5rem;
  font-size: 1rem;
  font-family: 'Creepster', cursive;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #ff6b35;
    color: #0a0a15;
    transform: translateY(-2px);
  }
`;

const TrophyIcon = styled.span`
  margin-right: 0.5rem;
  font-size: 1.5rem;
`;

interface PlayerStats {
  address: string;
  rank: number;
  gamesPlayed: number;
  gamesWon: number;
  gamesLost: number;
  winRate: number;
  eloRating: number;
  totalWinnings: string;
}

interface LeaderboardProps {
  onRefreshLeaderboard?: (filter: 'all' | 'weekly' | 'monthly') => Promise<PlayerStats[]>;
  userAddress?: string;
}

const Leaderboard: React.FC<LeaderboardProps> = ({
  onRefreshLeaderboard,
  userAddress
}) => {
  const [players, setPlayers] = useState<PlayerStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'weekly' | 'monthly'>('all');

  // Load leaderboard data
  const loadLeaderboard = async () => {
    if (!onRefreshLeaderboard) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const playerStats = await onRefreshLeaderboard(filter);
      setPlayers(playerStats);
    } catch (err) {
      setError('Failed to load leaderboard. Please try again.');
      console.error('Error loading leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load data on component mount and filter change
  useEffect(() => {
    loadLeaderboard();
  }, [filter, onRefreshLeaderboard]);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return '🏆';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  return (
    <LeaderboardContainer>
      <Title>🎃 Hall of Champions 🏆</Title>
      
      <FilterTabs>
        <FilterTab 
          active={filter === 'all'} 
          onClick={() => setFilter('all')}
        >
          All Time
        </FilterTab>
        <FilterTab 
          active={filter === 'weekly'} 
          onClick={() => setFilter('weekly')}
        >
          This Week
        </FilterTab>
        <FilterTab 
          active={filter === 'monthly'} 
          onClick={() => setFilter('monthly')}
        >
          This Month
        </FilterTab>
      </FilterTabs>

      <RefreshButton onClick={loadLeaderboard} disabled={loading}>
        🔄 Refresh Rankings
      </RefreshButton>

      <LeaderboardTable>
        <TableHeader>
          <div>Rank</div>
          <div>Player</div>
          <div>Win Rate</div>
          <div>ELO Rating</div>
          <div>Winnings</div>
        </TableHeader>

        {loading && <LoadingSpinner />}
        
        {error && <ErrorMessage>{error}</ErrorMessage>}
        
        {!loading && !error && players.map((player) => (
          <TableRow
            key={player.address}
            isCurrentUser={!!(userAddress && player.address.toLowerCase() === userAddress.toLowerCase())}
          >
            <Rank rank={player.rank}>
              <TrophyIcon>{getRankIcon(player.rank)}</TrophyIcon>
            </Rank>
            <PlayerAddress title={player.address}>
              {formatAddress(player.address)}
            </PlayerAddress>
            <StatValue>{player.winRate.toFixed(1)}%</StatValue>
            <StatValue>{player.eloRating}</StatValue>
            <StatValue>{player.totalWinnings} ETH</StatValue>
          </TableRow>
        ))}

        {!loading && !error && players.length === 0 && (
          <div style={{ 
            textAlign: 'center', 
            padding: '3rem', 
            color: 'rgba(255, 165, 0, 0.6)' 
          }}>
            <p>No players found. Start playing to appear on the leaderboard!</p>
          </div>
        )}
      </LeaderboardTable>

      {userAddress && (
        <div style={{ 
          marginTop: '2rem', 
          textAlign: 'center', 
          color: 'rgba(255, 165, 0, 0.8)' 
        }}>
          <p>Your address: {formatAddress(userAddress)}</p>
          <p>Find your ranking highlighted in the table above!</p>
        </div>
      )}
    </LeaderboardContainer>
  );
};

export default Leaderboard;