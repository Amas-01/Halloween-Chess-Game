import React from 'react';
import styled from 'styled-components';

const FooterContainer = styled.footer`
  background: linear-gradient(135deg, #0a0a15 0%, #1a0033 100%);
  border-top: 2px solid #ff6b35;
  color: #ffa500;
  font-family: 'Creepster', cursive;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 -5px 20px rgba(255, 107, 53, 0.3);
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
`;

const FooterSection = styled.div`
  text-align: left;
`;

const FooterTitle = styled.h3`
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: #ff8c00;
  text-shadow: 2px 2px 4px rgba(255, 107, 53, 0.7);
`;

const FooterLink = styled.a`
  display: block;
  color: #ffa500;
  text-decoration: none;
  margin: 0.5rem 0;
  transition: all 0.3s ease;
  font-size: 1rem;

  &:hover {
    color: #ff8c00;
    transform: translateX(5px);
    text-shadow: 0 0 10px rgba(255, 140, 0, 0.5);
  }
`;

const SocialLinks = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  justify-content: center;
`;

const SocialLink = styled.a`
  width: 40px;
  height: 40px;
  background: rgba(255, 107, 53, 0.2);
  border: 2px solid #ff6b35;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: #ffa500;
  transition: all 0.3s ease;
  text-decoration: none;

  &:hover {
    background: #ff6b35;
    color: #0a0a15;
    transform: translateY(-3px);
    box-shadow: 0 5px 15px rgba(255, 107, 53, 0.5);
  }
`;

const Copyright = styled.div`
  border-top: 1px solid rgba(255, 107, 53, 0.3);
  padding-top: 1rem;
  margin-top: 2rem;
  color: rgba(255, 165, 0, 0.7);
  font-size: 0.9rem;
`;

const HalloweenBadge = styled.div`
  background: linear-gradient(45deg, #ff6b35, #ff8c00);
  color: #0a0a15;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: bold;
  display: inline-block;
  margin: 1rem 0;
  animation: pulse 2s ease-in-out infinite;

  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.05); }
  }
`;

const NetworkInfo = styled.div`
  background: rgba(255, 107, 53, 0.1);
  border: 1px solid #ff6b35;
  border-radius: 8px;
  padding: 1rem;
  margin: 1rem 0;
  font-size: 0.9rem;
`;

const NetworkStatus = styled.div<{ status: 'connected' | 'disconnected' | 'wrong' }>`
  display: inline-block;
  padding: 0.3rem 0.8rem;
  border-radius: 15px;
  font-size: 0.8rem;
  font-weight: bold;
  text-transform: uppercase;
  margin-left: 0.5rem;
  
  ${props => {
    switch (props.status) {
      case 'connected':
        return `
          background: #00ff00;
          color: #0a0a15;
        `;
      case 'disconnected':
        return `
          background: #ff0000;
          color: #ffa500;
        `;
      case 'wrong':
        return `
          background: #ffa500;
          color: #0a0a15;
        `;
      default:
        return '';
    }
  }}
`;

interface FooterProps {
  networkStatus?: 'connected' | 'disconnected' | 'wrong';
  currentNetwork?: string;
}

const Footer: React.FC<FooterProps> = ({ 
  networkStatus = 'disconnected', 
  currentNetwork = 'Unknown' 
}) => {
  const getNetworkStatusText = () => {
    switch (networkStatus) {
      case 'connected':
        return 'Connected to Somnia Testnet';
      case 'wrong':
        return 'Wrong Network';
      case 'disconnected':
      default:
        return 'Not Connected';
    }
  };

  return (
    <FooterContainer>
      <FooterContent>
        <FooterSection>
          <FooterTitle>🎃 Game</FooterTitle>
          <FooterLink href="#play">Play Chess</FooterLink>
          <FooterLink href="#lobby">Game Lobby</FooterLink>
          <FooterLink href="#leaderboard">Leaderboard</FooterLink>
          <FooterLink href="#tournaments">Tournaments</FooterLink>
        </FooterSection>

        <FooterSection>
          <FooterTitle>📚 Learn</FooterTitle>
          <FooterLink href="#rules">Chess Rules</FooterLink>
          <FooterLink href="#tutorial">How to Play</FooterLink>
          <FooterLink href="#strategy">Strategy Guide</FooterLink>
          <FooterLink href="#faq">FAQ</FooterLink>
        </FooterSection>

        <FooterSection>
          <FooterTitle>⛓️ Blockchain</FooterTitle>
          <FooterLink href="#contract">Smart Contract</FooterLink>
          <FooterLink href="#token">Token Info</FooterLink>
          <FooterLink href="#gas">Gas Fees</FooterLink>
          <FooterLink href="#security">Security</FooterLink>
        </FooterSection>
      </FooterContent>

      <NetworkInfo>
        <div>
          Network Status: {getNetworkStatusText()}
          <NetworkStatus status={networkStatus}>
            {networkStatus}
          </NetworkStatus>
        </div>
        {currentNetwork && (
          <div style={{ marginTop: '0.5rem' }}>
            Current: {currentNetwork}
          </div>
        )}
      </NetworkInfo>

      <HalloweenBadge>
        🦇 Built for Halloween Hackathon 🎃
      </HalloweenBadge>


      <Copyright>
        <p>© 2025 Halloween Chess. All rights reserved.</p>
        <p>🎃 Spooky chess battles on blockchain 🦇</p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
          Built with React, Three.js, Solidity, and lots of Halloween spirit! 🧛‍♂️
        </p>
      </Copyright>
    </FooterContainer>
  );
};

export default Footer;