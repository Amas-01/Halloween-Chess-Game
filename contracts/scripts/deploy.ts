import { ethers } from "hardhat";
import hre from "hardhat";

async function main() {
  console.log("Deploying ChessGame contract to Somnia testnet...");

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)));

  // Deploy the ChessGame contract
  const ChessGame = await hre.ethers.getContractFactory("ChessGame");
  const chessGame = await ChessGame.deploy();

  await chessGame.waitForDeployment();
  
  const contractAddress = await chessGame.getAddress();
  console.log("ChessGame deployed to:", contractAddress);

  // Verify the contract on Etherscan
  console.log("Verifying contract on Somnia explorer...");
  
  try {
    await hre.run("verify:verify", {
      address: contractAddress,
      constructorArguments: [],
    });
    console.log("Contract verified successfully!");
  } catch (error: any) {
    console.error("Verification failed:", error.message);
  }

  console.log("\nDeployment Summary:");
  console.log("==================");
  console.log("Network: Somnia Testnet");
  console.log("Chain ID: 50311");
  console.log("Contract Address:", contractAddress);
  console.log("Explorer URL: https://explorer.somnia.network/address/" + contractAddress);
  console.log("RPC URL: https://dream-rpc.somnia.network");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });