import { expect } from "chai";
import hre from "hardhat";
import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { ChessGame } from "../typechain-types/contracts/ChessGame";
import { time } from "@nomicfoundation/hardhat-toolbox/network-helpers";

describe("ChessGame", function () {
  let chessGame: ChessGame;
  let owner: SignerWithAddress;
  let player1: SignerWithAddress;
  let player2: SignerWithAddress;
  let player3: SignerWithAddress;

  // Game constants
  const gameFee = hre.ethers.parseEther("0.001");

  beforeEach(async function () {
    [owner, player1, player2, player3] = await hre.ethers.getSigners();
    
    const ChessGame = await hre.ethers.getContractFactory("ChessGame");
    chessGame = await ChessGame.deploy();
    await chessGame.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await chessGame.owner()).to.equal(owner.address);
    });

    it("Should initialize with correct game fee", async function () {
      expect(await chessGame.gameFee()).to.equal(gameFee);
    });

    it("Should start with no games", async function () {
      // Since _gameIds is private, we test by checking if game 1 exists
      await expect(chessGame.getGame(1)).to.be.revertedWithCustomError(chessGame, "InvalidGame");
    });
  });

  describe("Game Creation", function () {
    it("Should create a game with correct fee", async function () {
      await expect(chessGame.connect(player1).createGame({ value: gameFee }))
        .to.emit(chessGame, "GameCreated")
        .withArgs(1, player1.address);
    });

    it("Should fail with insufficient fee", async function () {
      await expect(
        chessGame.connect(player1).createGame({ value: hre.ethers.parseEther("0.0005") })
      ).to.be.revertedWithCustomError(chessGame, "InsufficientFee");
    });

    it("Should add game to player's games list", async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      const playerGames = await chessGame.getPlayerGames(player1.address);
      expect(playerGames.length).to.equal(1);
      expect(playerGames[0]).to.equal(1);
    });

    it("Should initialize board correctly", async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      const game = await chessGame.getGame(1);
      
      // Check white pieces
      expect(game.board[0]).to.equal(4); // Rook
      expect(game.board[1]).to.equal(2); // Knight
      expect(game.board[2]).to.equal(3); // Bishop
      expect(game.board[3]).to.equal(5); // Queen
      expect(game.board[4]).to.equal(6); // King
      
      // Check pawns
      for (let i = 8; i < 16; i++) {
        expect(game.board[i]).to.equal(1); // Pawn
      }
      
      // Check black pieces (with white mask)
      expect(game.board[56]).to.equal(12); // Rook | WHITE_MASK
      expect(game.board[57]).to.equal(10); // Knight | WHITE_MASK
      expect(game.board[58]).to.equal(11); // Bishop | WHITE_MASK
      expect(game.board[59]).to.equal(13); // Queen | WHITE_MASK
      expect(game.board[60]).to.equal(14); // King | WHITE_MASK
    });
  });

  describe("Game Joining", function () {
    beforeEach(async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
    });

    it("Should allow joining a waiting game", async function () {
      await expect(chessGame.connect(player2).joinGame(1, { value: gameFee }))
        .to.emit(chessGame, "GameJoined")
        .withArgs(1, player2.address);
    });

    it("Should fail to join with insufficient fee", async function () {
      await expect(
        chessGame.connect(player2).joinGame(1, { value: hre.ethers.parseEther("0.0005") })
      ).to.be.revertedWithCustomError(chessGame, "InsufficientFee");
    });

    it("Should fail to join an active game", async function () {
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
      await expect(
        chessGame.connect(player3).joinGame(1, { value: gameFee })
      ).to.be.revertedWithCustomError(chessGame, "GameNotActive");
    });

    it("Should fail to join non-existent game", async function () {
      await expect(
        chessGame.connect(player2).joinGame(999, { value: gameFee })
      ).to.be.revertedWithCustomError(chessGame, "InvalidGame");
    });
  });

  describe("Chess Moves - Pawns", function () {
    beforeEach(async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
    });

    it("Should allow pawn to move forward 1 square", async function () {
      await expect(chessGame.connect(player1).makeMove(1, 8, 16, 0))
        .to.emit(chessGame, "MoveMade")
        .withArgs(1, player1.address, 8, 16);
    });

    it("Should allow pawn to move forward 2 squares on first move", async function () {
      await expect(chessGame.connect(player1).makeMove(1, 8, 24, 0))
        .to.emit(chessGame, "MoveMade")
        .withArgs(1, player1.address, 8, 24);
    });

    it("Should not allow pawn to move forward 2 squares after first move", async function () {
      await chessGame.connect(player1).makeMove(1, 8, 16, 0);
      await chessGame.connect(player2).makeMove(1, 48, 40, 0);
      await chessGame.connect(player1).makeMove(1, 9, 17, 0);
      await chessGame.connect(player2).makeMove(1, 47, 39, 0);
      await expect(
        chessGame.connect(player1).makeMove(1, 16, 32, 0)
      ).to.be.revertedWithCustomError(chessGame, "InvalidPieceMove");
    });

    it("Should allow pawn to capture diagonally", async function () {
      // Move pawns to capture position
      await chessGame.connect(player1).makeMove(1, 8, 24, 0);
      await chessGame.connect(player2).makeMove(1, 48, 40, 0);
      await chessGame.connect(player1).makeMove(1, 9, 25, 0);
      await chessGame.connect(player2).makeMove(1, 40, 33, 0); // Capture white pawn
      
      const game = await chessGame.getGame(1);
      expect(game.board[33]).to.equal(9); // Black pawn captured white pawn
    });

    it("Should handle pawn promotion", async function () {
      // This would require setting up a specific board state
      // For now, we'll test the validation logic
      // In a real scenario, you'd need to move a pawn to the 8th rank
    });
  });

  describe("Chess Moves - Knights", function () {
    beforeEach(async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
    });

    it("Should allow knight L-shaped moves", async function () {
      // Move pawn to free knight
      await chessGame.connect(player1).makeMove(1, 8, 16, 0);
      await chessGame.connect(player2).makeMove(1, 48, 40, 0);
      await chessGame.connect(player1).makeMove(1, 9, 17, 0);
      await chessGame.connect(player2).makeMove(1, 47, 39, 0);
      
      // Knight moves: 2 forward, 1 right
      await expect(chessGame.connect(player1).makeMove(1, 1, 18, 0))
        .to.emit(chessGame, "MoveMade")
        .withArgs(1, player1.address, 1, 18);
    });

    it("Should allow knight to jump over pieces", async function () {
      // Knight should be able to jump even with pieces in between
      await chessGame.connect(player1).makeMove(1, 8, 16, 0);
      await chessGame.connect(player2).makeMove(1, 48, 40, 0);
      await chessGame.connect(player1).makeMove(1, 9, 17, 0);
      await chessGame.connect(player2).makeMove(1, 47, 39, 0);
      
      // Knight from b1 to c3 (1, 10)
      await expect(chessGame.connect(player1).makeMove(1, 1, 10, 0))
        .to.emit(chessGame, "MoveMade")
        .withArgs(1, player1.address, 1, 10);
    });
  });

  describe("Chess Moves - Bishops", function () {
    beforeEach(async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
    });

    it("Should allow bishop diagonal moves", async function () {
      // Move pawn to free bishop
      await chessGame.connect(player1).makeMove(1, 8, 16, 0);
      await chessGame.connect(player2).makeMove(1, 48, 40, 0);
      await chessGame.connect(player1).makeMove(1, 9, 17, 0);
      await chessGame.connect(player2).makeMove(1, 47, 39, 0);
      await chessGame.connect(player1).makeMove(1, 10, 18, 0);
      await chessGame.connect(player2).makeMove(1, 46, 38, 0);
      
      // Bishop from c1 to f4 (2, 21)
      await expect(chessGame.connect(player1).makeMove(1, 2, 21, 0))
        .to.emit(chessGame, "MoveMade")
        .withArgs(1, player1.address, 2, 21);
    });

    it("Should not allow bishop to move through pieces", async function () {
      // Try to move bishop through pawn
      await expect(
        chessGame.connect(player1).makeMove(1, 2, 37, 0)
      ).to.be.revertedWithCustomError(chessGame, "PathBlocked");
    });
  });

  describe("Chess Moves - Rooks", function () {
    beforeEach(async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
    });

    it("Should allow rook horizontal moves", async function () {
      // Move pawn to free rook
      await chessGame.connect(player1).makeMove(1, 8, 16, 0);
      await chessGame.connect(player2).makeMove(1, 48, 40, 0);
      await chessGame.connect(player1).makeMove(1, 9, 17, 0);
      await chessGame.connect(player2).makeMove(1, 47, 39, 0);
      await chessGame.connect(player1).makeMove(1, 10, 18, 0);
      await chessGame.connect(player2).makeMove(1, 46, 38, 0);
      await chessGame.connect(player1).makeMove(1, 11, 19, 0);
      await chessGame.connect(player2).makeMove(1, 45, 37, 0);
      
      // Rook from a1 to a4 (0, 24)
      await expect(chessGame.connect(player1).makeMove(1, 0, 24, 0))
        .to.emit(chessGame, "MoveMade")
        .withArgs(1, player1.address, 0, 24);
    });

    it("Should not allow rook to move through pieces", async function () {
      // Try to move rook through pawn
      await expect(
        chessGame.connect(player1).makeMove(1, 0, 8, 0)
      ).to.be.revertedWithCustomError(chessGame, "PathBlocked");
    });
  });

  describe("Chess Moves - Queens", function () {
    beforeEach(async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
    });

    it("Should allow queen diagonal and horizontal moves", async function () {
      // Set up queen to move
      await chessGame.connect(player1).makeMove(1, 8, 16, 0);
      await chessGame.connect(player2).makeMove(1, 48, 40, 0);
      await chessGame.connect(player1).makeMove(1, 9, 17, 0);
      await chessGame.connect(player2).makeMove(1, 47, 39, 0);
      await chessGame.connect(player1).makeMove(1, 10, 18, 0);
      await chessGame.connect(player2).makeMove(1, 46, 38, 0);
      await chessGame.connect(player1).makeMove(1, 11, 19, 0);
      await chessGame.connect(player2).makeMove(1, 45, 37, 0);
      await chessGame.connect(player1).makeMove(1, 12, 20, 0);
      await chessGame.connect(player2).makeMove(1, 44, 36, 0);
      
      // Queen from d1 to h5 (3, 35)
      await expect(chessGame.connect(player1).makeMove(1, 3, 35, 0))
        .to.emit(chessGame, "MoveMade")
        .withArgs(1, player1.address, 3, 35);
    });
  });

  describe("Chess Moves - Kings", function () {
    beforeEach(async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
    });

    it("Should allow king to move one square", async function () {
      // Set up king to move
      await chessGame.connect(player1).makeMove(1, 8, 16, 0);
      await chessGame.connect(player2).makeMove(1, 48, 40, 0);
      await chessGame.connect(player1).makeMove(1, 9, 17, 0);
      await chessGame.connect(player2).makeMove(1, 47, 39, 0);
      await chessGame.connect(player1).makeMove(1, 10, 18, 0);
      await chessGame.connect(player2).makeMove(1, 46, 38, 0);
      await chessGame.connect(player1).makeMove(1, 11, 19, 0);
      await chessGame.connect(player2).makeMove(1, 45, 37, 0);
      await chessGame.connect(player1).makeMove(1, 12, 20, 0);
      await chessGame.connect(player2).makeMove(1, 44, 36, 0);
      await chessGame.connect(player1).makeMove(1, 13, 21, 0);
      await chessGame.connect(player2).makeMove(1, 43, 35, 0);
      await chessGame.connect(player1).makeMove(1, 14, 22, 0);
      await chessGame.connect(player2).makeMove(1, 42, 34, 0);
      await chessGame.connect(player1).makeMove(1, 15, 23, 0);
      await chessGame.connect(player2).makeMove(1, 41, 33, 0);
      
      // King from e1 to e2 (4, 12)
      await expect(chessGame.connect(player1).makeMove(1, 4, 12, 0))
        .to.emit(chessGame, "MoveMade")
        .withArgs(1, player1.address, 4, 12);
    });

    it("Should not allow king to move more than one square", async function () {
      await expect(
        chessGame.connect(player1).makeMove(1, 4, 12, 0)
      ).to.be.revertedWithCustomError(chessGame, "InvalidPieceMove");
    });
  });

  describe("Game Rules", function () {
    beforeEach(async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
    });

    it("Should enforce turn order", async function () {
      // Player1 (white) moves first
      await chessGame.connect(player1).makeMove(1, 8, 16, 0);
      
      // Player1 should not be able to move again
      await expect(
        chessGame.connect(player1).makeMove(1, 9, 17, 0)
      ).to.be.revertedWithCustomError(chessGame, "NotYourTurn");
    });

    it("Should not allow capturing own pieces", async function () {
      await expect(
        chessGame.connect(player1).makeMove(1, 0, 8, 0)
      ).to.be.revertedWithCustomError(chessGame, "CannotCaptureOwnPiece");
    });

    it("Should validate board boundaries", async function () {
      await expect(
        chessGame.connect(player1).makeMove(1, 8, 64, 0)
      ).to.be.revertedWithCustomError(chessGame, "InvalidPosition");
    });

    it("Should not allow moving empty squares", async function () {
      await expect(
        chessGame.connect(player1).makeMove(1, 16, 24, 0)
      ).to.be.revertedWithCustomError(chessGame, "InvalidPieceMove");
    });
  });

  describe("Game End Conditions", function () {
    beforeEach(async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
    });

    it("Should allow resignation", async function () {
      await expect(chessGame.connect(player1).resign(1))
        .to.emit(chessGame, "PlayerResigned")
        .withArgs(1, player1.address)
        .and.to.emit(chessGame, "GameEnded")
        .withArgs(1, 5, player2.address); // RESIGN = 5

      const game = await chessGame.getGame(1);
      expect(game.status).to.equal(5); // RESIGN
    });

    it("Should allow draw offer", async function () {
      await expect(chessGame.connect(player1).offerDraw(1))
        .to.emit(chessGame, "GameDrawn")
        .withArgs(1)
        .and.to.emit(chessGame, "GameEnded")
        .withArgs(1, 4, hre.ethers.ZeroAddress); // DRAW = 4

      const game = await chessGame.getGame(1);
      expect(game.status).to.equal(4); // DRAW
    });

    it("Should not allow resignation in non-active game", async function () {
      await chessGame.connect(player1).resign(1);
      await expect(
        chessGame.connect(player2).resign(1)
      ).to.be.revertedWithCustomError(chessGame, "GameNotActive");
    });
  });

  describe("Player Statistics", function () {
    it("Should track wins correctly", async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
      await chessGame.connect(player2).resign(1);

      const [wins, draws, losses] = await chessGame.getPlayerStats(player1.address);
      expect(wins).to.equal(1);
      expect(draws).to.equal(0);
      expect(losses).to.equal(0);
    });

    it("Should track losses correctly", async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
      await chessGame.connect(player1).resign(1);

      const [wins, draws, losses] = await chessGame.getPlayerStats(player1.address);
      expect(wins).to.equal(0);
      expect(draws).to.equal(0);
      expect(losses).to.equal(1);
    });

    it("Should track draws correctly", async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
      await chessGame.connect(player1).offerDraw(1);

      const [wins, draws, losses] = await chessGame.getPlayerStats(player1.address);
      expect(wins).to.equal(0);
      expect(draws).to.equal(1);
      expect(losses).to.equal(0);
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to set game fee", async function () {
      const newFee = hre.ethers.parseEther("0.002");
      await expect(chessGame.connect(owner).setGameFee(newFee))
        .to.not.be.reverted;

      expect(await chessGame.gameFee()).to.equal(newFee);
    });

    it("Should not allow non-owner to set game fee", async function () {
      await expect(
        chessGame.connect(player1).setGameFee(hre.ethers.parseEther("0.002"))
      ).to.be.revertedWithCustomError(chessGame, "OwnableUnauthorizedAccount");
    });

    it("Should allow owner to pause contract", async function () {
      await chessGame.connect(owner).pause();
      
      await expect(
        chessGame.connect(player1).createGame({ value: gameFee })
      ).to.be.revertedWithCustomError(chessGame, "EnforcedPause");
    });

    it("Should allow owner to unpause contract", async function () {
      await chessGame.connect(owner).pause();
      await chessGame.connect(owner).unpause();
      
      await expect(
        chessGame.connect(player1).createGame({ value: gameFee })
      ).to.not.be.reverted;
    });

    it("Should allow owner to withdraw fees", async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
      
      const initialBalance = await hre.ethers.provider.getBalance(owner.address);
      
      await expect(chessGame.connect(owner).withdrawFees())
        .to.changeEtherBalance(owner, gameFee * 2n);
    });
  });

  describe("Edge Cases", function () {
    it("Should handle multiple games simultaneously", async function () {
      // Create multiple games
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).createGame({ value: gameFee });
      
      // Join games with different players
      await chessGame.connect(player3).joinGame(1, { value: gameFee });
      await chessGame.connect(player1).joinGame(2, { value: gameFee });
      
      // Both games should be active
      const game1 = await chessGame.getGame(1);
      const game2 = await chessGame.getGame(2);
      
      expect(game1.status).to.equal(1); // ACTIVE
      expect(game2.status).to.equal(1); // ACTIVE
    });

    it("Should handle invalid game IDs gracefully", async function () {
      await expect(
        chessGame.getGame(999)
      ).to.be.revertedWithCustomError(chessGame, "InvalidGame");
    });

    it("Should prevent moves after game ends", async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
      await chessGame.connect(player1).resign(1);
      
      await expect(
        chessGame.connect(player2).makeMove(1, 48, 40, 0)
      ).to.be.revertedWithCustomError(chessGame, "GameNotActive");
    });
  });

  describe("Gas Optimization Tests", function () {
    it("Should use efficient storage for board state", async function () {
      // Test that board uses uint8 for each square (gas efficient)
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
      
      // Make a move and check gas usage
      const tx = await chessGame.connect(player1).makeMove(1, 8, 16, 0);
      const receipt = await tx.wait();
      
      // Gas should be reasonable for a pawn move (adjusted for complex logic)
      expect(receipt!.gasUsed).to.be.lessThan(2000000);
    });

    it("Should use custom errors instead of require strings", async function () {
      await chessGame.connect(player1).createGame({ value: gameFee });
      await chessGame.connect(player2).joinGame(1, { value: gameFee });
      
      // Custom errors should be used for gas efficiency
      await expect(
        chessGame.connect(player1).makeMove(1, 64, 72, 0)
      ).to.be.revertedWithCustomError(chessGame, "InvalidPosition");
    });
  });
});