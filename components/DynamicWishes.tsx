
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import { Wish } from '../types';

interface DynamicWishesProps {
  wishes: Wish[];
}

const SingleWish: React.FC<{ wish: Wish; index: number }> = ({ wish, index }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Create varied orbit parameters based on the wish ID/Index to ensure visual diversity
  const orbitParams = useMemo(() => {
    const r = wish.radius || 10;
    const speed = wish.speed || 0.2;
    // Generate different orbit types based on index
    const type = index % 3; // 0: Horizontal Ring, 1: Polar/Tilted, 2: Spiral
    return { r, speed, type, offset: Math.random() * Math.PI * 2 };
  }, [wish, index]);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.getElapsedTime();
      const { r, speed, type, offset } = orbitParams;
      const angle = t * speed + offset;

      let x = 0, y = 0, z = 0;

      if (type === 0) {
        // Classic horizontal orbit with slight wave
        x = r * Math.cos(angle);
        z = r * Math.sin(angle);
        y = wish.yOffset + Math.sin(t * 0.5) * 0.5;
      } else if (type === 1) {
        // Tilted/Polar orbit
        const tilt = wish.inclination || 0.5;
        x = r * Math.cos(angle);
        const zRaw = r * Math.sin(angle);
        y = zRaw * Math.sin(tilt) + wish.yOffset;
        z = zRaw * Math.cos(tilt);
      } else {
        // Spiral / Helix motion
        x = (r + Math.sin(t * 0.2)) * Math.cos(angle);
        z = (r + Math.cos(t * 0.2)) * Math.sin(angle);
        y = wish.yOffset + Math.sin(t * 0.3);
      }

      groupRef.current.position.set(x, y, z);
      // Look at center-ish but keep text readable
      groupRef.current.lookAt(0, wish.yOffset, 0);
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.1} floatIntensity={0.5}>
        <Text
          color={wish.color}
          fontSize={wish.size}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="black"
          maxWidth={8}
          textAlign="center"
          // Font removed to prevent loading hangs/black screen
        >
          {wish.text}
          <meshStandardMaterial emissive={wish.color} emissiveIntensity={0.8} toneMapped={false} />
        </Text>
      </Float>
    </group>
  );
};

const DynamicWishes: React.FC<DynamicWishesProps> = ({ wishes }) => {
  return (
    <group>
      {wishes.map((wish, i) => (
        <SingleWish key={wish.id} wish={wish} index={i} />
      ))}
    </group>
  );
};

export default DynamicWishes;
