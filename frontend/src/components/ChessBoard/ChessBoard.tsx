import React, { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useGameState } from '../../hooks/useGameState';

// Chess piece types
export enum PieceType {
  PAWN = 1,
  KNIGHT = 2,
  BISHOP = 3,
  ROOK = 4,
  QUEEN = 5,
  KING = 6
}

// Chess colors
export enum PieceColor {
  WHITE = 8,
  BLACK = 16
}

interface ChessPiece {
  type: PieceType;
  color: PieceColor;
  position: [number, number, number];
}

interface ChessBoardProps {
  onMove?: (from: [number, number], to: [number, number]) => void;
  currentPlayer?: 'white' | 'black';
}

// Halloween-themed chess piece component
const HalloweenPiece: React.FC<{ piece: ChessPiece; onClick: () => void }> = ({ piece, onClick }) => {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current && hovered) {
      meshRef.current.rotation.y += 0.01;
    }
  });

  const getPieceGeometry = () => {
    const isWhite = piece.color === PieceColor.WHITE;
    
    switch (piece.type) {
      case PieceType.PAWN:
        return (
          <group>
            // Ghost-like pawn with pumpkin head
            <sphereGeometry args={[0.25, 16, 16]} />
            <mesh position={[0, 0.3, 0]}>
              <coneGeometry args={[0.2, 0.3, 8]} />
              <meshStandardMaterial color={isWhite ? '#ff6b35' : '#8b0000'} />
            </mesh>
          </group>
        );
        
      case PieceType.KNIGHT:
        return (
          <group>
            // Halloween knight - skeleton horse head
            <coneGeometry args={[0.3, 0.8, 8]} />
            <mesh position={[0.2, 0.4, 0]}>
              <boxGeometry args={[0.1, 0.3, 0.1]} />
              <meshStandardMaterial color={isWhite ? '#ffa500' : '#4b0082'} />
            </mesh>
          </group>
        );
        
      case PieceType.BISHOP:
        return (
          <group>
            // Witch hat bishop
            <cylinderGeometry args={[0.2, 0.4, 0.8, 8]} />
            <mesh position={[0, 0.6, 0]}>
              <coneGeometry args={[0.3, 0.4, 8]} />
              <meshStandardMaterial color={isWhite ? '#ff8c00' : '#2f0854'} />
            </mesh>
          </group>
        );
        
      case PieceType.ROOK:
        return (
          <group>
            // Haunted castle tower rook
            <boxGeometry args={[0.5, 0.8, 0.5]} />
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[0.6, 0.1, 0.6]} />
              <meshStandardMaterial color={isWhite ? '#ffa500' : '#4b0082'} />
            </mesh>
            <mesh position={[0.2, 0.7, 0]}>
              <boxGeometry args={[0.1, 0.2, 0.1]} />
              <meshStandardMaterial color={isWhite ? '#ff6b35' : '#8b0000'} />
            </mesh>
            <mesh position={[-0.2, 0.7, 0]}>
              <boxGeometry args={[0.1, 0.2, 0.1]} />
              <meshStandardMaterial color={isWhite ? '#ff6b35' : '#8b0000'} />
            </mesh>
          </group>
        );
        
      case PieceType.QUEEN:
        return (
          <group>
            // Vampire queen with crown
            <octahedronGeometry args={[0.4]} />
            <mesh position={[0, 0.6, 0]}>
              <coneGeometry args={[0.3, 0.2, 8]} />
              <meshStandardMaterial color={isWhite ? '#ff8c00' : '#8b0000'} />
            </mesh>
            <mesh position={[0, 0.8, 0]}>
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshStandardMaterial color={isWhite ? '#ffa500' : '#4b0082'} />
            </mesh>
          </group>
        );
        
      case PieceType.KING:
        return (
          <group>
            // Pumpkin king with crown
            <dodecahedronGeometry args={[0.35]} />
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[0.4, 0.1, 0.4]} />
              <meshStandardMaterial color={isWhite ? '#ff6b35' : '#8b0000'} />
            </mesh>
            <mesh position={[0.15, 0.7, 0]}>
              <coneGeometry args={[0.08, 0.2, 6]} />
              <meshStandardMaterial color={isWhite ? '#ffa500' : '#4b0082'} />
            </mesh>
            <mesh position={[-0.15, 0.7, 0]}>
              <coneGeometry args={[0.08, 0.2, 6]} />
              <meshStandardMaterial color={isWhite ? '#ffa500' : '#4b0082'} />
            </mesh>
            <mesh position={[0, 0.75, 0]}>
              <coneGeometry args={[0.08, 0.25, 6]} />
              <meshStandardMaterial color={isWhite ? '#ff8c00' : '#2f0854'} />
            </mesh>
          </group>
        );
        
      default:
        return <sphereGeometry args={[0.3]} />;
    }
  };

  const getPieceColor = () => {
    if (piece.color === PieceColor.WHITE) {
      return hovered ? '#ff8c00' : '#ffa500'; // Pumpkin orange for white pieces
    } else {
      return hovered ? '#4b0082' : '#2f0854'; // Dark purple for black pieces
    }
  };

  return (
    <group
      ref={meshRef}
      position={piece.position}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh>
        {getPieceGeometry()}
        <meshStandardMaterial
          color={getPieceColor()}
          emissive={piece.color === PieceColor.WHITE ? '#ff6b35' : '#8b0000'}
          emissiveIntensity={hovered ? 0.4 : 0.2}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>
      {/* Add glowing effect for Halloween theme */}
      {hovered && (
        <mesh>
          <sphereGeometry args={[0.6, 16, 16]} />
          <meshBasicMaterial
            color={piece.color === PieceColor.WHITE ? '#ff6b35' : '#8b0000'}
            transparent
            opacity={0.1}
          />
        </mesh>
      )}
    </group>
  );
};

// Chess board square component
const BoardSquare: React.FC<{
  position: [number, number, number];
  color: 'light' | 'dark';
  onClick: () => void;
  isValidMove?: boolean;
}> = ({ position, color, onClick, isValidMove = false }) => {
  const [hovered, setHovered] = useState(false);

  const getSquareColor = () => {
    if (isValidMove) return '#00ff00'; // Green for valid moves
    if (hovered) return '#ff69b4'; // Hot pink on hover
    return color === 'light' ? '#2a1810' : '#1a0f08'; // Dark Halloween colors
  };

  return (
    <group position={position}>
      <mesh
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[1, 0.1, 1]} />
        <meshStandardMaterial
          color={getSquareColor()}
          roughness={0.8}
          metalness={0.2}
        />
      </mesh>
      {/* Add subtle border for each square */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[0.98, 0.01, 0.98]} />
        <meshStandardMaterial
          color={color === 'light' ? '#3a2820' : '#0a0503'}
          roughness={0.9}
        />
      </mesh>
    </group>
  );
};

// Fog effect component
const FogEffect: React.FC = () => {
  return (
    <fog attach="fog" args={['#1a0033', 5, 30]} />
  );
};

// Particle effects for Halloween atmosphere
const HalloweenParticles: React.FC = () => {
  const particlesRef = useRef<THREE.Points>(null);
  
  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += 0.001;
      particlesRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  const particlesCount = 50;
  const positions = new Float32Array(particlesCount * 3);
  
  for (let i = 0; i < particlesCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 20;
    positions[i + 1] = Math.random() * 5;
    positions[i + 2] = (Math.random() - 0.5) * 20;
  }

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particlesCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ff8c00"
        size={0.1}
        transparent
        opacity={0.6}
      />
    </points>
  );
};

// Main chess board component
const ChessBoard3D: React.FC<ChessBoardProps> = ({ onMove, currentPlayer = 'white' }) => {
  const { gameState, handleSquareClick, resetGame } = useGameState();

  return (
    <>
      <FogEffect />
      <HalloweenParticles />
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={0.8} color="#ff6b35" />
      <pointLight position={[-10, 10, -10]} intensity={0.5} color="#8b0000" />
      <spotLight
        position={[0, 15, 0]}
        angle={0.3}
        penumbra={1}
        intensity={0.5}
        color="#ffa500"
        castShadow
      />
      
      {/* Chess board squares */}
      {Array.from({ length: 8 }, (_, row) =>
        Array.from({ length: 8 }, (_, col) => {
          const x = col - 3.5;
          const z = row - 3.5;
          const isLight = (row + col) % 2 === 0;
          const isValidMove = gameState.validMoves.some(([vx, vz]) => vx === x && vz === z);
          
          return (
            <BoardSquare
              key={`${row}-${col}`}
              position={[x, 0, z]}
              color={isLight ? 'light' : 'dark'}
              onClick={() => handleSquareClick(x, z)}
              isValidMove={isValidMove}
            />
          );
        })
      )}
      
      {/* Chess pieces */}
      {gameState.pieces.map((piece, index) => (
        <HalloweenPiece
          key={index}
          piece={piece}
          onClick={() => {
            const [x, , z] = piece.position;
            handleSquareClick(Math.round(x), Math.round(z));
          }}
        />
      ))}
      
      {/* Coordinate labels */}
      {Array.from({ length: 8 }, (_, i) => (
        <Text
          key={`label-${i}`}
          position={[i - 3.5, 0.2, -4.5]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.3}
          color="#ff6b35"
        >
          {String.fromCharCode(97 + i)}
        </Text>
      ))}
      
      {Array.from({ length: 8 }, (_, i) => (
        <Text
          key={`number-${i}`}
          position={[-4.5, 0.2, i - 3.5]}
          rotation={[-Math.PI / 2, 0, Math.PI / 2]}
          fontSize={0.3}
          color="#ff6b35"
        >
          {String(8 - i)}
        </Text>
      ))}
      
      <OrbitControls
        enablePan={false}
        minDistance={5}
        maxDistance={20}
        maxPolarAngle={Math.PI / 2}
      />
    </>
  );
};

// Main ChessBoard component wrapper
const ChessBoard: React.FC<ChessBoardProps> = (props) => {
  return (
    <div style={{
      width: '100%',
      height: '100vh',
      background: 'linear-gradient(135deg, #0a001a 0%, #1a0033 50%, #2a0044 100%)',
      position: 'relative'
    }}>
      <Canvas
        camera={{ position: [0, 10, 10], fov: 60 }}
        shadows
      >
        <ChessBoard3D {...props} />
      </Canvas>
      {/* Add Halloween-themed overlay effects */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'radial-gradient(circle at center, transparent 0%, rgba(255, 107, 53, 0.1) 100%)',
        pointerEvents: 'none',
      }} />
    </div>
  );
};

export default ChessBoard;