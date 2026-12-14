import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function PathsRealm({ active, isSpeechDimension = false }) {
  const beamRef = useRef();
  const threadsRef = useRef();

  // Create a vertical fade texture so the Coordinate beam dissolves softly into space
  const beamTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 128, 0, 0);
    grad.addColorStop(0, 'rgba(255, 250, 210, 0.95)');
    grad.addColorStop(0.35, 'rgba(253, 224, 120, 0.55)');
    grad.addColorStop(0.75, 'rgba(125, 211, 252, 0.18)');
    grad.addColorStop(1, 'rgba(125, 211, 252, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 128);
    return new THREE.CanvasTexture(canvas);
  }, []);

  // Sweeping golden Coordinate branches arching across the sky
  const threadArrays = useMemo(() => {
    const list = [];
    const count = 22;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const spread = 24 + (i % 4) * 16;
      const coords = [];
      const segments = 26;

      for (let s = 0; s <= segments; s++) {
        const t = s / segments;
        const curve = Math.pow(t, 1.35) * spread;
        const twist = angle + t * 0.55;
        coords.push(
          Math.cos(twist) * curve,
          8 + t * 115,
          Math.sin(twist) * curve
        );
      }
      list.push({
        positions: new Float32Array(coords),
        count: segments + 1,
        color: i % 2 === 0 ? '#fef08a' : '#bae6fd',
        id: i
      });
    }
    return list;
  }, []);

  useFrame(({ clock }) => {
    if (!active && !isSpeechDimension) return;
    const t = clock.getElapsedTime();

    if (beamRef.current) {
      const baseOp = isSpeechDimension ? 0.72 : 0.45;
      beamRef.current.material.opacity = baseOp + Math.sin(t * 2.5) * 0.08;
      beamRef.current.rotation.y = t * 0.2;
    }
    if (threadsRef.current) {
      threadsRef.current.rotation.y = -t * 0.09;
    }
  });

  if (!active && !isSpeechDimension) return null;

  const scaleFactor = isSpeechDimension ? 1.35 : 0.9;

  return (
    <group scale={[scaleFactor, scaleFactor, scaleFactor]}>
      {/* Altitude-fading Coordinate Pillar */}
      <mesh ref={beamRef} position={[0, 58, 0]}>
        <cylinderGeometry args={[0.35, 1.8, 110, 16, 1, true]} />
        <meshBasicMaterial
          map={beamTexture}
          transparent
          opacity={0.5}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Branching Golden Paths Canopy */}
      <group ref={threadsRef}>
        {threadArrays.map((item) => (
          <line key={item.id}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={item.count}
                array={item.positions}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial
              color={item.color}
              transparent
              opacity={isSpeechDimension ? 0.65 : 0.35}
            />
          </line>
        ))}
      </group>
    </group>
  );
}
