import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ChristmasTreeProps {
  decorationSeed: number;
}

const ChristmasTree: React.FC<ChristmasTreeProps> = ({ decorationSeed }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const starRef = useRef<THREE.Mesh>(null);
  
  // Increased particle count for a very dense, substantial feel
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
      // Height from -7.5 to 7.5
      const t = Math.random(); 
      const height = t * 15 - 7.5; 
      
      // Base Cone taper (wider at bottom)
      let maxRadius = (1 - t) * 8.0; 
      
      // Layering effect to simulate pine branches
      // We create "tiers" of branches using a sine wave
      const layerPhase = height * 2.5; 
      const branchExtension = Math.pow(Math.sin(layerPhase), 2) * 1.5; // Squaring makes peaks sharper
      maxRadius += branchExtension;

      // Volumetric Filling:
      // Use sqrt(random) to fill the disc uniformly, so it's not hollow.
      // We also bias slightly towards the center for a dense core.
      const rRandom = Math.random();
      const r = maxRadius * Math.pow(rRandom, 0.4); // Power < 0.5 pushes points out, Power > 0.5 pulls in. 0.4 is balanced.
      
      const angle = Math.random() * Math.PI * 2;

      pos[i * 3] = r * Math.cos(angle);
      pos[i * 3 + 1] = height;
      pos[i * 3 + 2] = r * Math.sin(angle);

      // 2. Color Logic
      const isHighlight = Math.random() > 0.92; // 8% ornaments
      let color;
      
      if (isHighlight) {
         color = highlightColors[Math.floor(Math.random() * highlightColors.length)];
         rnd[i] = Math.random() + 10; // >10 = Light/Ornament
      } else {
         color = mainColorObj.clone();
         // Vary the green brightness to give depth to the needles
         const depthShade = (1 - (r / (maxRadius + 0.1))) * 0.5 + 0.5; // Inner is darker
         color.multiplyScalar(0.5 + Math.random() * 0.5 * depthShade);
         rnd[i] = Math.random(); // <10 = Leaf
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
      pointsRef.current.rotation.y = time * 0.05;

      const geometry = pointsRef.current.geometry;
      const colorsAttr = geometry.attributes.color as THREE.BufferAttribute;
      
      // Animation loop
      for (let i = 0; i < particleCount; i++) {
        if (randomValues[i] > 10) {
           // Twinkle lights
           const phase = (randomValues[i] - 10) * 50; 
           const flicker = Math.sin(time * 2.5 + phase);
           const brightness = 1.2 + flicker * 0.5; 
           
           colorsAttr.setXYZ(
             i, 
             originalColors[i*3] * brightness, 
             originalColors[i*3+1] * brightness, 
             originalColors[i*3+2] * brightness
           );
        }
      }
      colorsAttr.needsUpdate = true;
    }

    if (starRef.current) {
        starRef.current.rotation.y = -time;
        starRef.current.position.y = 8.5 + Math.sin(time) * 0.2;
        const scale = 1.2 + Math.sin(time * 2) * 0.2;
        starRef.current.scale.set(scale, scale, scale);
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
        {/* slightly larger size for visibility, slightly lower opacity for blending */}
        <pointsMaterial
          size={0.12} 
          vertexColors
          transparent
          opacity={0.85} 
          sizeAttenuation={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Star */}
      <mesh ref={starRef} position={[0, 8.5, 0]}>
        <octahedronGeometry args={[1.2, 0]} />
        <meshBasicMaterial color="#FFD700" toneMapped={false} />
        <pointLight color="#FFD700" intensity={3} distance={20} decay={2} />
      </mesh>
      
      {/* Core Glow */}
      <pointLight position={[0, 0, 0]} color={colors[0] > 0.5 ? "#0f4728" : "#0b2647"} intensity={1.5} distance={12} decay={2} />
    </group>
  );
};

export default ChristmasTree;