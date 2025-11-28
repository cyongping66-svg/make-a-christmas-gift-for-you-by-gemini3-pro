
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ChristmasTreeProps {
  decorationSeed: number;
}

const ChristmasTree: React.FC<ChristmasTreeProps> = ({ decorationSeed }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const starRef = useRef<THREE.Mesh>(null);
  
  // High particle count for solid volume
  const particleCount = 22000;
  
  const { positions, colors, randomValues } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const cols = new Float32Array(particleCount * 3);
    const rnd = new Float32Array(particleCount);

    const palettes = [
      { main: "#1a4d2e", highlights: ["#ff3333", "#ffd700", "#ffffff"] }, // Classic
      { main: "#0b2647", highlights: ["#66ccff", "#ffffff", "#c0c0c0"] }, // Icy
      { main: "#2d0a31", highlights: ["#ff00ff", "#ffd700", "#00ffff"] }, // Magic
    ];

    const palette = palettes[decorationSeed % palettes.length];
    const mainColorObj = new THREE.Color(palette.main);
    const highlightColors = palette.highlights.map(c => new THREE.Color(c));

    for (let i = 0; i < particleCount; i++) {
      // 1. Structure Logic
      const t = Math.random(); 
      const height = t * 16 - 8; // Taller tree
      
      // Base Cone taper
      let maxRadius = (1 - t) * 7.5; 
      
      // Layering effect (pine boughs)
      const layerPhase = height * 2.5; 
      const branchExtension = Math.pow(Math.sin(layerPhase), 2) * 1.8; 
      maxRadius += branchExtension;

      // Volumetric Filling with center bias
      const rRandom = Math.random();
      const r = maxRadius * Math.pow(rRandom, 0.45); 
      
      const angle = Math.random() * Math.PI * 2;

      pos[i * 3] = r * Math.cos(angle);
      pos[i * 3 + 1] = height;
      pos[i * 3 + 2] = r * Math.sin(angle);

      // 2. Color Logic
      const isHighlight = Math.random() > 0.95; // Fewer ornaments, mostly dust
      let color;
      
      if (isHighlight) {
         color = highlightColors[Math.floor(Math.random() * highlightColors.length)];
         rnd[i] = Math.random() + 10; 
      } else {
         color = mainColorObj.clone();
         // Gradients
         const depthShade = (1 - (r / (maxRadius + 0.1))) * 0.6 + 0.4;
         color.multiplyScalar(depthShade);
         rnd[i] = Math.random(); 
      }

      cols[i * 3] = color.r;
      cols[i * 3 + 1] = color.g;
      cols[i * 3 + 2] = color.b;
    }

    return { positions: pos, colors: cols, randomValues: rnd };
  }, [decorationSeed]);

  const originalColors = useMemo(() => Float32Array.from(colors), [colors]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (pointsRef.current) {
      pointsRef.current.rotation.y = time * 0.03; 

      const geometry = pointsRef.current.geometry;
      const colorsAttr = geometry.attributes.color as THREE.BufferAttribute;
      
      for (let i = 0; i < particleCount; i++) {
        // Twinkle logic
        if (randomValues[i] > 10) {
           const phase = (randomValues[i] - 10) * 50; 
           const flicker = Math.sin(time * 3 + phase);
           const brightness = 1.5 + flicker * 0.8; 
           
           colorsAttr.setXYZ(
             i, 
             originalColors[i*3] * brightness, 
             originalColors[i*3+1] * brightness, 
             originalColors[i*3+2] * brightness
           );
        } else if (Math.random() > 0.999) {
            // Random dust sparkle
             const sparkle = 2.0;
             colorsAttr.setXYZ(i, originalColors[i*3]*sparkle, originalColors[i*3+1]*sparkle, originalColors[i*3+2]*sparkle);
        } else {
             // Reset dust
             colorsAttr.setXYZ(i, originalColors[i*3], originalColors[i*3+1], originalColors[i*3+2]);
        }
      }
      colorsAttr.needsUpdate = true;
    }

    if (starRef.current) {
        starRef.current.rotation.y = -time;
        starRef.current.rotation.z = Math.sin(time) * 0.1;
    }
  });

  return (
    <group>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={particleCount}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        {/* Slightly larger particle size (0.09) to prevent hollow look on high-res */}
        <pointsMaterial
          size={0.09} 
          vertexColors
          transparent
          opacity={0.75} 
          sizeAttenuation={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Star */}
      <mesh ref={starRef} position={[0, 9, 0]}>
        <octahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={2} toneMapped={false} />
        <pointLight color="#FFD700" intensity={2} distance={25} decay={2} />
      </mesh>
      
      {/* Inner Glow */}
      <pointLight position={[0, -2, 0]} color={colors[0] > 0.5 ? "#0f4728" : "#0b2647"} intensity={1.5} distance={15} decay={2} />
    </group>
  );
};

export default ChristmasTree;
