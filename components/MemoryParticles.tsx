
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Image, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { Memory } from '../types';

interface MemoryParticlesProps {
  memories: Memory[];
}

const SingleMemory: React.FC<{ memory: Memory }> = ({ memory }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
        // Gentle bobbing
        meshRef.current.position.y = memory.position[1] + Math.sin(state.clock.getElapsedTime() + memory.position[0]) * 0.2;
    }
  });

  return (
    <Billboard
      position={[memory.position[0], memory.position[1], memory.position[2]]}
      follow={true}
      lockX={false}
      lockY={false}
      lockZ={false}
    >
      <Image 
        url={memory.url} 
        transparent 
        scale={[1.5, 1.5]} 
        opacity={0.9}
        radius={0.1} // rounded corners
      >
        {/* Adds a glowing border effect via custom shader in Drei's Image or just generic material props */}
      </Image>
      {/* Glow backing */}
      <mesh position={[0,0,-0.05]}>
         <planeGeometry args={[1.7, 1.7]} />
         <meshBasicMaterial color="#ffaa00" transparent opacity={0.3} blending={THREE.AdditiveBlending} />
      </mesh>
    </Billboard>
  );
};

const MemoryParticles: React.FC<MemoryParticlesProps> = ({ memories }) => {
  return (
    <group>
      {memories.map((mem) => (
        <SingleMemory key={mem.id} memory={mem} />
      ))}
    </group>
  );
};

export default MemoryParticles;
