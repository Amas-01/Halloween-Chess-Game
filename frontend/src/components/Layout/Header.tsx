import React from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Trophy, Users, Gamepad2 } from 'lucide-react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  networkStatus?: 'connected' | 'disconnected' | 'wrong';
  currentNetwork?: string;
  isConnected?: boolean;
  address?: string;
}

const HeaderContainer = styled.header`
  background: linear-gradient(135deg, #1a1a2e 0%, #0a0a15 100%);
  border-bottom: 2px solid #ff6b35;
  padding: 15px 30px;
  box-shadow: 0 4px 20px rgba(255, 107, 53, 0.3);
  position: sticky;
  top: 0;
  z-index: 1000;
  backdrop-filter: blur(10px);
`;

const HeaderContent = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
`;

const Logo = styled(motion.div)`
  font-size: 24px;
  font-weight: bold;
  color: #ff6b35;
  text-shadow: 0 0 20px rgba(255, 107, 53, 0.5);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;

  &:hover {
    transform: scale(1.05);
    text-shadow: 0 0 30px rgba(255, 107, 53, 0.8);
  }
`;

const Nav = styled.nav`
  display: flex;
  gap: 30px;
  align-items: center;

  @media (max-width: 768px) {
    display: none;
  }
`;

const NavLink = styled(motion.button)<{ $active?: boolean }>`
  background: ${props => props.$active ? '#ff6b35' : 'transparent'};
  color: ${props => props.$active ? '#0a0a15' : '#ff6b35'};
  border: 2px solid #ff6b35;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: 'Creepster', cursive;

  &:hover {
    background: #ff8800;
    color: #0a0a15;
    transform: translateY(-2px);
    box-shadow: 0 4px 15px rgba(255, 136, 0, 0.4);
  }
`;

const WalletSection = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
`;

const NetworkIndicator = styled.div<{ $connected?: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  background: ${props => props.$connected ? '#00ff00' : '#ff0000'};
  color: #0a0a15;
  box-shadow: 0 0 15px ${props => props.$connected ? 'rgba(0, 255, 0, 0.3)' : 'rgba(255, 0, 0, 0.3)'};
`;

const StyledConnectButton = styled.div`
  .rk-connect-button {
    background: #ff6b35 !important;
    color: #ffffff !important;
    border: none !important;
    padding: 10px 20px !important;
    border-radius: 25px !important;
    font-weight: 600 !important;
    font-family: 'Creepster', cursive !important;
    transition: all 0.3s ease !important;
    
    &:hover {
      background: #ff8800 !important;
      transform: scale(1.05) !important;
      box-shadow: 0 4px 20px rgba(255, 107, 53, 0.4) !important;
    }
  }
`;

const MobileMenu = styled.button`
  display: none;
  background: #ff6b35;
  color: #0a0a15;
  border: none;
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;

  @media (max-width: 768px) {
    display: block;
  }
`;

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate, networkStatus, currentNetwork }) => {
  const { address, isConnected } = useAccount();

  const navItems = [
    { id: 'lobby', label: 'Games', icon: Gamepad2 },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'landing', label: 'Home', icon: Users },
  ];

  return (
    <HeaderContainer>
      <HeaderContent>
        <Logo
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          onClick={() => onNavigate('landing')}
        >
          🎃 Graveyard Chess 👻
        </Logo>

        <Nav>
          {navItems.map((item) => (
            <NavLink
              key={item.id}
              $active={currentPage === item.id}
              onClick={() => onNavigate(item.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
        </Nav>

        <WalletSection>
          {isConnected && (
            <NetworkIndicator $connected={networkStatus === 'connected'}>
              <div style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: networkStatus === 'connected' ? '#00ff00' : '#ff0000'
              }} />
              {networkStatus === 'connected' ? 'Somnia Testnet' : (currentNetwork || 'Unknown')}
            </NetworkIndicator>
          )}
          <StyledConnectButton>
            <ConnectButton 
              showBalance={false}
              chainStatus="none"
              accountStatus={{
                smallScreen: 'avatar',
                largeScreen: 'full',
              }}
            />
          </StyledConnectButton>
        </WalletSection>

        <MobileMenu>
          <Users size={24} />
        </MobileMenu>
      </HeaderContent>
    </HeaderContainer>
  );
};

export default Header;