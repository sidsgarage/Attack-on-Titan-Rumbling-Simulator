import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function ConcentricWall({ radius, height, thickness, segments = 48 }) {
  const buttresses = useMemo(() => {
    const count = Math.floor(segments / 2);
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      return {
        id: i,
        x: Math.cos(angle) * (radius + thickness * 0.35),
        z: Math.sin(angle) * (radius + thickness * 0.35),
        rotY: -angle
      };
    });
  }, [radius, thickness, segments]);

  return (
    <group>
      {/* Main Curved Stone Wall Cylinder */}
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[radius, radius + thickness * 0.25, height, segments, 1, true]} />
        <meshStandardMaterial
          color="#d6d3d1"
          roughness={0.85}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Top Wall Walkway Rim */}
      <mesh position={[0, height, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius - thickness * 0.4, radius + thickness * 0.4, segments]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.75} side={THREE.DoubleSide} />
      </mesh>

      {/* Structural Support Buttresses */}
      {buttresses.map((b) => (
        <mesh key={b.id} position={[b.x, height * 0.48, b.z]} rotation={[0, b.rotY, 0]}>
          <boxGeometry args={[thickness * 0.7, height * 0.96, thickness * 0.55]} />
          <meshStandardMaterial color="#a8a29e" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

export default function ParadisHumanEren({ scoutsActive = false, ScoutSquadComponent = null }) {
  const erenGroupRef = useRef();
  const cloakRef = useRef();
  const rightArmRef = useRef();
  const auraRef = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Subtle breathing / wind stance on human Eren
    if (erenGroupRef.current) {
      erenGroupRef.current.position.y = Math.sin(t * 2.2) * 0.03;
    }

    // Wind billowing through the Survey Corps cloak
    if (cloakRef.current) {
      cloakRef.current.rotation.x = -0.22 + Math.sin(t * 3.4) * 0.07;
      cloakRef.current.rotation.z = Math.cos(t * 2.6) * 0.04;
    }

    // Slight tension in Eren's raised hand (ready to bite/transform)
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = -0.35 + Math.sin(t * 2.8) * 0.04;
    }

    // Gentle Coordinate pulse at Eren's feet
    if (auraRef.current) {
      const pulse = 0.85 + Math.sin(t * 3) * 0.15;
      auraRef.current.scale.set(pulse, pulse, 1);
      auraRef.current.material.opacity = 0.28 + Math.sin(t * 3) * 0.12;
    }
  });
  return (
    <group>
      {/* Subtle Sunlight & Rim Illumination on Paradis */}
      <pointLight color="#fef08a" intensity={18} distance={28} position={[0, 8, 4]} />

      {/* Three Concentric Walls: Sina (Inner), Rose (Middle), Maria (Outer) */}
      <ConcentricWall radius={3.2} height={1.45} thickness={0.28} segments={40} />
      <ConcentricWall radius={5.6} height={1.55} thickness={0.32} segments={52} />
      <ConcentricWall radius={8.2} height={1.65} thickness={0.36} segments={64} />

      {/* Faint Golden Coordinate Seal Beneath Eren */}
      <mesh ref={auraRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
        <ringGeometry args={[0.45, 1.35, 32]} />
        <meshBasicMaterial
          color="#fde047"
          transparent
          opacity={0.35}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Articulated Human Eren Yeager Figurine (Scaled for Orbital Visibility) */}
      <group ref={erenGroupRef} scale={0.72}>
        {/* Boots */}
        <mesh position={[-0.22, 0.35, 0.04]}>
          <cylinderGeometry args={[0.13, 0.15, 0.7, 12]} />
          <meshStandardMaterial color="#1c1917" roughness={0.5} metalness={0.2} />
        </mesh>
        <mesh position={[0.22, 0.35, -0.02]}>
          <cylinderGeometry args={[0.13, 0.15, 0.7, 12]} />
          <meshStandardMaterial color="#1c1917" roughness={0.5} metalness={0.2} />
        </mesh>

        {/* Trousers & Waist Harness Straps */}
        <mesh position={[-0.21, 1.05, 0.02]}>
          <capsuleGeometry args={[0.14, 0.65, 6, 12]} />
          <meshStandardMaterial color="#27272a" roughness={0.75} />
        </mesh>
        <mesh position={[0.21, 1.05, -0.02]}>
          <capsuleGeometry args={[0.14, 0.65, 6, 12]} />
          <meshStandardMaterial color="#27272a" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.48, 0]}>
          <cylinderGeometry args={[0.31, 0.32, 0.16, 14]} />
          <meshStandardMaterial color="#451a03" roughness={0.6} />
        </mesh>

        {/* Sculpted Torso (Dark Coat / Vest) */}
        <mesh position={[0, 2.02, 0]} scale={[1.15, 1, 0.78]}>
          <capsuleGeometry args={[0.32, 0.72, 8, 16]} />
          <meshStandardMaterial color="#18181b" roughness={0.65} />
        </mesh>

        {/* Open Coat Collar & Chest V-Neck */}
        <mesh position={[0, 2.38, 0.21]} rotation={[0.25, 0, 0]}>
          <coneGeometry args={[0.18, 0.38, 3]} />
          <meshStandardMaterial color="#e7e5e4" roughness={0.8} />
        </mesh>

        {/* Left Arm (Relaxed at Side) */}
        <group position={[-0.46, 2.34, 0]} rotation={[0.08, 0, 0.12]}>
          <mesh position={[0, -0.38, 0]}>
            <capsuleGeometry args={[0.1, 0.58, 6, 10]} />
            <meshStandardMaterial color="#18181b" roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.74, 0.04]}>
            <sphereGeometry args={[0.095, 10, 10]} />
            <meshStandardMaterial color="#eab696" roughness={0.55} />
          </mesh>
        </group>

        {/* Right Arm (Slightly Raised in Transformation Stance) */}
        <group ref={rightArmRef} position={[0.46, 2.34, 0.05]} rotation={[-0.35, 0, -0.14]}>
          <mesh position={[0, -0.36, 0.06]}>
            <capsuleGeometry args={[0.1, 0.56, 6, 10]} />
            <meshStandardMaterial color="#18181b" roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.7, 0.14]}>
            <sphereGeometry args={[0.095, 10, 10]} />
            <meshStandardMaterial color="#eab696" roughness={0.55} />
          </mesh>
        </group>

        {/* Neck & Sculpted Head */}
        <mesh position={[0, 2.58, 0.02]}>
          <cylinderGeometry args={[0.11, 0.13, 0.2, 12]} />
          <meshStandardMaterial color="#eab696" roughness={0.55} />
        </mesh>
        <mesh position={[0, 2.86, 0.04]} scale={[0.92, 1.08, 0.98]}>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial color="#f1c29b" roughness={0.52} />
        </mesh>

        {/* Glowing Emerald Titan-Shifter Eyes */}
        <mesh position={[-0.085, 2.88, 0.26]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshBasicMaterial color="#34d399" />
        </mesh>
        <mesh position={[0.085, 2.88, 0.26]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshBasicMaterial color="#34d399" />
        </mesh>

        {/* Swept-Back Season 4 Dark Hair + Front Bangs */}
        <mesh position={[0, 2.94, -0.03]} scale={[1.05, 1.06, 1.12]}>
          <sphereGeometry args={[0.265, 16, 16]} />
          <meshStandardMaterial color="#1c1917" roughness={0.85} />
        </mesh>
        <mesh position={[-0.14, 2.86, 0.19]} rotation={[0.2, -0.3, 0.25]}>
          <coneGeometry args={[0.08, 0.34, 6]} />
          <meshStandardMaterial color="#1c1917" roughness={0.85} />
        </mesh>
        <mesh position={[0.15, 2.85, 0.18]} rotation={[0.2, 0.3, -0.25]}>
          <coneGeometry args={[0.08, 0.32, 6]} />
          <meshStandardMaterial color="#1c1917" roughness={0.85} />
        </mesh>

        {/* Flowing Survey Corps Emerald Cloak */}
        <group ref={cloakRef} position={[0, 2.46, -0.16]} rotation={[-0.22, 0, 0]}>
          <mesh position={[0, -0.78, -0.14]} scale={[1.25, 1, 0.55]}>
            <coneGeometry args={[0.56, 1.65, 14, 1, true]} />
            <meshStandardMaterial
              color="#14532d"
              roughness={0.82}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>

      {scoutsActive && ScoutSquadComponent && <ScoutSquadComponent active={scoutsActive} />}
    </group>
  );
}
