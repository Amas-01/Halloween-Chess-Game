import React from 'react';
import styled from 'styled-components';

const LandingContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #0a0a15 0%, #1a0033 25%, #2f0854 50%, #4b0082 75%, #6a0dad 100%);
  color: #ffa500;
  font-family: 'Creepster', cursive;
  position: relative;
  overflow: hidden;
`;

const FogOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 50% 50%, transparent 0%, rgba(26, 0, 51, 0.4) 100%);
  pointer-events: none;
  animation: fogDrift 20s ease-in-out infinite alternate;

  @keyframes fogDrift {
    0% { transform: translateX(-50px) translateY(-50px); }
    100% { transform: translateX(50px) translateY(50px); }
  }
`;

const Content = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 2rem;
`;

const Title = styled.h1`
  font-size: 5rem;
  text-align: center;
  margin-bottom: 1rem;
  text-shadow: 
    0 0 10px #ff6b35,
    0 0 20px #ff6b35,
    0 0 30px #ff6b35,
    0 0 40px #ff6b35,
    0 0 70px #ff6b35,
    0 0 80px #ff6b35,
    0 0 100px #ff6b35,
    0 0 150px #ff6b35;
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

const Subtitle = styled.h2`
  font-size: 2rem;
  text-align: center;
  margin-bottom: 3rem;
  color: #ff8c00;
  text-shadow: 2px 2px 4px rgba(255, 107, 53, 0.7);
`;

const FeatureGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  max-width: 1200px;
  margin: 3rem 0;
  width: 100%;
`;

const FeatureCard = styled.div`
  background: rgba(0, 0, 0, 0.7);
  border: 2px solid #ff6b35;
  border-radius: 15px;
  padding: 2rem;
  text-align: center;
  transition: all 0.3s ease;
  box-shadow: 0 0 20px rgba(255, 107, 53, 0.3);

  &:hover {
    transform: translateY(-10px);
    box-shadow: 0 10px 30px rgba(255, 107, 53, 0.5);
    border-color: #ff8c00;
  }
`;

const FeatureIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
  animation: float 3s ease-in-out infinite;

  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
`;

const FeatureTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: #ffa500;
`;

const FeatureDescription = styled.p`
  font-size: 1rem;
  line-height: 1.6;
  color: rgba(255, 165, 0, 0.8);
`;

const CTASection = styled.div`
  text-align: center;
  margin: 3rem 0;
`;

const CTAButton = styled.button`
  background: linear-gradient(45deg, #ff6b35, #ff8c00);
  color: #0a0a15;
  border: none;
  padding: 1.5rem 3rem;
  font-size: 1.5rem;
  font-family: 'Creepster', cursive;
  border-radius: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(255, 107, 53, 0.4);
  margin: 0 1rem;
  text-transform: uppercase;
  letter-spacing: 2px;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 30px rgba(255, 107, 53, 0.6);
    background: linear-gradient(45deg, #ff8c00, #ffa500);
  }

  &:active {
    transform: translateY(-2px);
  }
`;

const SecondaryButton = styled(CTAButton)`
  background: transparent;
  border: 2px solid #ff6b35;
  color: #ffa500;

  &:hover {
    background: rgba(255, 107, 53, 0.2);
  }
`;

const StatsSection = styled.div`
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  margin: 3rem 0;
  width: 100%;
  max-width: 800px;
`;

const StatItem = styled.div`
  text-align: center;
  margin: 1rem;
`;

const StatNumber = styled.div`
  font-size: 3rem;
  font-weight: bold;
  color: #ff6b35;
  text-shadow: 2px 2px 4px rgba(255, 107, 53, 0.7);
`;

const StatLabel = styled.div`
  font-size: 1.2rem;
  color: #ff8c00;
  margin-top: 0.5rem;
`;

const FloatingPumpkin = styled.div<{ delay: number }>`
  position: absolute;
  font-size: 2rem;
  animation: float ${props => props.delay}s ease-in-out infinite;
  opacity: 0.7;
  pointer-events: none;

  @keyframes float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-20px) rotate(180deg); }
  }
`;

const FloatingBat = styled.div<{ delay: number }>`
  position: absolute;
  font-size: 1.5rem;
  animation: fly ${props => props.delay}s ease-in-out infinite;
  opacity: 0.6;
  pointer-events: none;

  @keyframes fly {
    0% { transform: translateX(-100px) translateY(0px); }
    25% { transform: translateX(100px) translateY(-30px); }
    50% { transform: translateX(200px) translateY(0px); }
    75% { transform: translateX(100px) translateY(30px); }
    100% { transform: translateX(-100px) translateY(0px); }
  }
`;

interface LandingPageProps {
  onPlayNow?: () => void;
  onViewLeaderboard?: () => void;
  onConnectWallet?: () => void;
  isConnected?: boolean;
}

const LandingPage: React.FC<LandingPageProps> = ({
  onPlayNow,
  onViewLeaderboard,
  onConnectWallet,
  isConnected = false
}) => {
  return (
    <LandingContainer>
      <FogOverlay />
      
      {/* Floating decorations */}
      <FloatingPumpkin style={{ top: '10%', left: '10%' }} delay={3}>🎃</FloatingPumpkin>
      <FloatingPumpkin style={{ top: '20%', right: '15%' }} delay={4}>🎃</FloatingPumpkin>
      <FloatingPumpkin style={{ bottom: '30%', left: '20%' }} delay={5}>🎃</FloatingPumpkin>
      <FloatingBat style={{ top: '15%', right: '30%' }} delay={6}>🦇</FloatingBat>
      <FloatingBat style={{ bottom: '20%', right: '10%' }} delay={7}>🦇</FloatingBat>
      <FloatingBat style={{ top: '40%', left: '5%' }} delay={8}>🦇</FloatingBat>

      <Content>
        <Title>🎃 Halloween Chess 🦇</Title>
        <Subtitle>Spooky 3D Chess Battles on the Blockchain</Subtitle>

        <FeatureGrid>
          <FeatureCard>
            <FeatureIcon>♟️</FeatureIcon>
            <FeatureTitle>Traditional Chess Rules</FeatureTitle>
            <FeatureDescription>
              Experience authentic FIDE chess gameplay with complete rule implementation. 
              No spooky tricks - just pure skill-based competition!
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>🎮</FeatureIcon>
            <FeatureTitle>3D Halloween Theme</FeatureTitle>
            <FeatureDescription>
              Immerse yourself in a haunting 3D chess world with pumpkin pieces, 
              vampire kings, and eerie fog effects.
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>⛓️</FeatureIcon>
            <FeatureTitle>On-Chain Gaming</FeatureTitle>
            <FeatureDescription>
              Play securely on the Somnia blockchain with smart contracts ensuring 
              fair play and instant payouts.
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>🏆</FeatureIcon>
            <FeatureTitle>Leaderboard & Rankings</FeatureTitle>
            <FeatureDescription>
              Climb the Halloween Chess leaderboard, track your ELO rating, 
              and compete for the top spot!
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>💰</FeatureIcon>
            <FeatureTitle>Bet & Earn</FeatureTitle>
            <FeatureDescription>
              Place bets on your chess skills and earn cryptocurrency rewards 
              for your victories.
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>🌐</FeatureIcon>
            <FeatureTitle>Global Competition</FeatureTitle>
            <FeatureDescription>
              Challenge players from around the world in real-time 
              Halloween-themed chess battles.
            </FeatureDescription>
          </FeatureCard>
        </FeatureGrid>

        <StatsSection>
          <StatItem>
            <StatNumber>1000+</StatNumber>
            <StatLabel>Active Players</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>5000+</StatNumber>
            <StatLabel>Games Played</StatLabel>
          </StatItem>
          <StatItem>
            <StatNumber>50+</StatNumber>
            <StatLabel>Daily Tournaments</StatLabel>
          </StatItem>
        </StatsSection>

        <CTASection>
          {!isConnected ? (
            <CTAButton onClick={onConnectWallet}>
              🦇 Connect Wallet to Start
            </CTAButton>
          ) : (
            <>
              <CTAButton onClick={onPlayNow}>
                ⚔️ Play Now
              </CTAButton>
              <SecondaryButton onClick={onViewLeaderboard}>
                🏆 View Leaderboard
              </SecondaryButton>
            </>
          )}
        </CTASection>
      </Content>
    </LandingContainer>
  );
};

export default LandingPage;