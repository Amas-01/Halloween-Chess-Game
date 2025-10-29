// Configuration values from environment variables
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "0x36E2fF7DEf8a00325Af4436fc0f3291dC4C99e56"; 
export const WALLET_CONNECT_PROJECT_ID = import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID || "1a01a9e9200f82266e8bd1fd93ebc210"; 
export const CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID) || 50312;
export const RPC_URL = import.meta.env.VITE_RPC_URL || "https://dream-rpc.somnia.network"; 
export const EXPLORER_URL = import.meta.env.VITE_EXPLORER_URL || "https://shannon-explorer.somnia.network/"; 
export const GAME_FEE = import.meta.env.VITE_GAME_FEE || "0.01"; // 0.01 ETH in wei
export const MAX_GAME_TIME = Number(import.meta.env.VITE_MAX_GAME_TIME) || 86400; // 24 hours in seconds
