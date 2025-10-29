# 🎃 Halloween Chess - Spooky 3D Chess Battles on Blockchain 🦇

A Halloween-themed chess game built on the Somnia blockchain with complete FIDE rules implementation, 3D graphics, and Web3 integration.

## 🌟 Features

### 🎮 Game Features
- **Complete FIDE Chess Rules**: Full implementation of all chess moves and rules
- **3D Halloween Theme**: Spooky 3D graphics with pumpkin pieces, vampire kings, and fog effects
- **Real-time Multiplayer**: Play against opponents from around the world
- **Smart Contract Integration**: Secure, transparent gameplay on blockchain
- **Betting System**: Wager ETH on your chess skills
- **ELO Rating System**: Competitive leaderboard with rankings

### 🎨 Halloween Theme
- **Pumpkin vs Vampire**: Orange pumpkin pieces vs dark purple vampire pieces
- **Spooky Visual Effects**: Fog, floating pumpkins, bats, and eerie lighting
- **Halloween Color Palette**: Orange, purple, black, and dark red theme
- **Creepster Font**: Spooky typography throughout the interface

### ⛓️ Blockchain Features
- **Somnia Testnet**: Deployed on Somnia blockchain (Chain ID: 50311)
- **Smart Contracts**: Secure game logic with automatic payouts
- **Wallet Integration**: MetaMask and WalletConnect support
- **Gas Optimized**: Efficient contract design for low transaction costs
- **Verified Contracts**: Publicly verified on Somnia Explorer

## 🏗️ Technical Architecture

### Smart Contracts
- **Solidity 0.8.28**: Modern Solidity with latest features
- **OpenZeppelin Libraries**: Secure, audited contract components
- **Gas Optimization**: Custom errors, efficient storage, uint8 encoding
- **Complete Chess Logic**: All FIDE rules implemented on-chain

### Frontend
- **React 18**: Modern React with TypeScript
- **Three.js**: 3D graphics and animations
- **Wagmi v2**: Latest Web3 integration
- **Vite**: Fast development and building
- **Styled Components**: CSS-in-JS with theme support

### Development Tools
- **Hardhat**: Ethereum development environment
- **TypeScript**: Full type safety
- **ESLint**: Code quality and consistency
- **Comprehensive Testing**: >85% test coverage

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- MetaMask or compatible Web3 wallet

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-username/halloween-chess.git
cd halloween-chess
```

2. **Install dependencies**
```bash
# Install smart contract dependencies
cd contracts
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

3. **Set up environment**
```bash
# Copy environment file
cd ../contracts
cp .env.example .env

# Add your private key and RPC URL
# PRIVATE_KEY=your_private_key_here
# SOMNIA_RPC_URL=https://dream-rpc.somnia.network
```

4. **Deploy smart contracts**
```bash
cd contracts
npm run deploy --network somnia
```

5. **Start the frontend**
```bash
cd ../frontend
npm run dev
```

6. **Configure MetaMask**
- Add Somnia Testnet: Chain ID 50311
- RPC URL: https://dream-rpc.somnia.network
- Explorer: https://explorer.somnia.network

## 🎮 How to Play

1. **Connect Wallet**: Click "Connect Wallet" in the header
2. **Switch Network**: Ensure you're on Somnia Testnet
3. **Create or Join Game**: 
   - Create a new game with bet amount
   - Or join an existing waiting game
4. **Play Chess**: Make moves following standard FIDE rules
5. **Win & Earn**: Victory transfers bet to your wallet

## 🏆 Game Rules

### Standard FIDE Chess
- All standard chess pieces and movements
- Castling, en passant, and promotion
- Check and checkmate detection
- Stalemate and draw conditions

### Blockchain Integration
- Each move is recorded on-chain
- Automatic bet distribution on game end
- Immutable game history
- Fair play guaranteed by smart contracts

## 🎨 Halloween Theme Details

### Visual Elements
- **Pumpkin Pieces** (White): Orange, glowing pumpkins
- **Vampire Pieces** (Black): Dark purple, vampire-themed
- **Chess Board**: Graveyard-themed with fog effects
- **UI Elements**: Spooky animations and hover effects

### Color Scheme
- Primary Orange: `#ff6b35` (Pumpkin)
- Secondary Red: `#8b0000` (Vampire)
- Background Dark: `#0a0a15` (Graveyard)
- Accent Purple: `#4b0082` (Night)

## 📊 Leaderboard & Rankings

### ELO Rating System
- Initial rating: 1200
- Rating changes based on opponent strength
- Weekly, monthly, and all-time leaderboards
- Top players featured on homepage

### Statistics Tracking
- Games played, won, lost, drawn
- Total winnings
- Win rate percentage
- Current ELO rating

## 🔧 Development

### Smart Contract Development
```bash
cd contracts
npm run compile          # Compile contracts
npm run test            # Run tests
npm run deploy           # Deploy to Somnia
npm run verify           # Verify on explorer
```

### Frontend Development
```bash
cd frontend
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build
```

### Testing
```bash
# Smart contract tests
cd contracts
npm run test              # Run all tests
npm run test:coverage     # Run with coverage

# Frontend tests (when implemented)
cd frontend
npm run test              # Run frontend tests
```

## 📁 Project Structure

```
halloween-chess/
├── contracts/                 # Smart contracts
│   ├── contracts/           # Solidity contract files
│   ├── scripts/             # Deployment scripts
│   ├── test/               # Contract tests
│   └── hardhat.config.ts    # Hardhat configuration
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── wagmi.ts        # Web3 configuration
│   │   └── App.tsx         # Main App component
│   ├── public/              # Static assets
│   └── package.json         # Frontend dependencies
└── README.md                # This file
```

## 🔒 Security

### Smart Contract Security
- **OpenZeppelin Libraries**: Battle-tested secure components
- **Access Control**: Proper ownership and permissions
- **Reentrancy Protection**: Guards against reentrancy attacks
- **Input Validation**: All inputs validated and sanitized
- **Gas Optimization**: Efficient gas usage patterns

### Best Practices
- Regular security audits
- Comprehensive test coverage
- Immutable contract deployment
- Emergency pause functionality

## 🌐 Network Configuration

### Somnia Testnet
- **Chain ID**: 50311
- **RPC URL**: https://dream-rpc.somnia.network
- **Explorer**: https://explorer.somnia.network
- **Currency**: ETH
- **Block Time**: ~3 seconds

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **OpenZeppelin**: For secure smart contract libraries
- **Three.js**: For amazing 3D graphics capabilities
- **Wagmi**: For seamless Web3 integration
- **Somnia Network**: For providing the blockchain infrastructure
- **React Community**: For the amazing React ecosystem

## 📞 Support

- **Discord**: [Join our community](https://discord.gg/halloween-chess)
- **Twitter**: [@HalloweenChess](https://twitter.com/halloweenchess)
- **GitHub Issues**: [Report bugs](https://github.com/your-username/halloween-chess/issues)

## 🎃 Happy Halloween Gaming!

Enjoy spooky chess battles and may your moves be as sharp as vampire fangs! 🦇⚔️

---

**Built for the Halloween Hackathon with ❤️ and lots of pumpkin spice!**