// This setup uses Hardhat Ignition to manage smart contract deployments.
// Learn more about it at https://hardhat.org/ignition

import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const ChessGameModule = buildModule("ChessGameModule", (m) => {
  // Deploy the ChessGame contract
  const chessGame = m.contract("ChessGame", []);

  // Return the deployed contract
  return { chessGame };
});

export default ChessGameModule;