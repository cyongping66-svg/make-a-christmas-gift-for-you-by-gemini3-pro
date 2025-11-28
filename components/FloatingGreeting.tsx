import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float } from '@react-three/drei';
import * as THREE from 'three';

interface FloatingGreetingProps {
  text: string;
}

const FloatingGreeting: React.FC<FloatingGreetingProps> = ({ text }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.15;
    }
  });

  if (!text) return null;

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <Text
          position={[0, 0, 9]}
          fontSize={1.0}
          color="#FFD700"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="#b61726"
          textAlign="center"
          maxWidth={12}
        >
          {text}
          <meshStandardMaterial emissive="#FFD700" emissiveIntensity={0.4} toneMapped={false} />
        </Text>
      </Float>
      
      {/* Glitter */}
      <points>
         <bufferGeometry>
            <bufferAttribute 
              attach="attributes-position"
              count={60}
              array={new Float32Array(Array.from({length: 180}, () => (Math.random() - 0.5) * 12))}
              itemSize={3}
            />
         </bufferGeometry>
         <pointsMaterial size={0.08} color="white" transparent opacity={0.6} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
};

export default FloatingGreeting;