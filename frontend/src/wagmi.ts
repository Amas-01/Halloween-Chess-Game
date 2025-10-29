import { http, createConfig } from 'wagmi';
import { mainnet, polygon, arbitrum, optimism } from 'wagmi/chains';
import { defineChain } from 'viem';
import { WALLET_CONNECT_PROJECT_ID } from './config';

// Handle MetaMask provider conflicts
declare global {
  interface Window {
    ethereum?: any;
  }
}

// Prevent multiple wallet providers from conflicting
if (typeof window !== 'undefined' && window.ethereum) {
  // Store original provider if not already stored
  if (!window.ethereum.isMetaMask && !window.ethereum._originalProvider) {
    window.ethereum._originalProvider = window.ethereum;
  }
  
  // Only try to define the property if it's not already defined as non-configurable
  try {
    // Check if the property is configurable
    const descriptor = Object.getOwnPropertyDescriptor(window, 'ethereum');
    if (!descriptor || descriptor.configurable) {
      Object.defineProperty(window, 'ethereum', {
        value: window.ethereum,
        writable: false,
        configurable: false
      });
    }
  } catch (error) {
    console.warn('Could not redefine ethereum property:', error);
  }
}

// Somnia Testnet configuration
export const somniaTestnet = defineChain({
  id: 50312,
  name: 'Somnia Testnet',
  nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://dream-rpc.somnia.network'] },
  },
  blockExplorers: {
    default: { name: 'Somnia Explorer', url: 'https://shannon-explorer.somnia.network' },
  },
  testnet: true,
});

// Create Wagmi config for RainbowKit
export const config = createConfig({
  chains: [somniaTestnet, mainnet, polygon, arbitrum, optimism],
  transports: {
    [somniaTestnet.id]: http(),
    [mainnet.id]: http(),
    [polygon.id]: http(),
    [arbitrum.id]: http(),
    [optimism.id]: http(),
  },
});

// Export chains for use in components
// Helper function to check if user is on correct network
export const isCorrectNetwork = (chainId: number | bigint | string | undefined): boolean => {
  const normalizedChainId = typeof chainId === 'string' ? parseInt(chainId, 16) : Number(chainId);
  console.log('Checking network:', chainId, 'Normalized:', normalizedChainId, 'Expected:', somniaTestnet.id);
  return normalizedChainId === somniaTestnet.id;
};

// Helper function to get network name
export const getNetworkName = (chainId: number | bigint | string | undefined): string => {
  const normalizedChainId = typeof chainId === 'string' ? parseInt(chainId, 16) : Number(chainId);
  switch (normalizedChainId) {
    case somniaTestnet.id:
      return 'Somnia Testnet';
    case mainnet.id:
      return 'Ethereum Mainnet';
    case polygon.id:
      return 'Polygon';
    case arbitrum.id:
      return 'Arbitrum';
    case optimism.id:
      return 'Optimism';
    default:
      return `Unknown Network (${chainId})`;
  }
};

// Helper function to add Somnia Testnet to wallet if not already added
export const addSomniaTestnetToWallet = async (): Promise<void> => {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask or compatible wallet not found');
  }

  try {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [
        {
          chainId: `0x${somniaTestnet.id.toString(16)}`,
          chainName: somniaTestnet.name,
          nativeCurrency: somniaTestnet.nativeCurrency,
          rpcUrls: {
            default: { http: ['https://dream-rpc.somnia.network'] },
          },
          blockExplorerUrls: somniaTestnet.blockExplorers,
        },
      ],
    });
  } catch (addError) {
    console.error('Failed to add Somnia Testnet to wallet:', addError);
    throw new Error('Failed to add Somnia Testnet to your wallet');
  }
};
