import { ethers, ignition, run } from "hardhat";
import ChessGameModule from "../ignition/modules/ChessGame";

async function main() {
  console.log("Deploying ChessGame contract using Hardhat Ignition to Somnia testnet...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)));

  // Deploy the contract using ignition
  console.log("Starting deployment with ignition...");
  try {
    const { chessGame } = await ignition.deploy(ChessGameModule);
    
    await chessGame.waitForDeployment();
    const contractAddress = await chessGame.getAddress();
    console.log("ChessGame deployed to:", contractAddress);

    // Verify the contract on Somnia explorer
    console.log("Verifying contract on Somnia explorer...");
    
    try {
      await run("verify:verify", {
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
    console.log("Chain ID: 50312");
    console.log("Contract Address:", contractAddress);
    console.log("Explorer URL: https://shannon-explorer.somnia.network/address/" + contractAddress);
    console.log("RPC URL: https://dream-rpc.somnia.network");
  } catch (error: any) {
    console.error("Deployment failed:", error.message);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });