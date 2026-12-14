import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function ScoutSquad({ active = true }) {
  const squadRef = useRef();
  const cablesRef = useRef();
  const blastsRef = useRef();

  const scouts = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => ({
      angleOffset: (i / 8) * Math.PI * 2,
      radius: 10.5 + (i % 3) * 1.8,
      height: 12.5 + (i % 4) * 1.9,
      speed: 3.1 + (i % 3) * 0.7,
      zShift: (i - 3.5) * 2.3,
      anchorY: 12 + (i % 3) * 1.8,
      anchorZ: (i - 3.5) * 1.7,
      id: i
    }));
  }, []);

  const blasts = useMemo(() => {
    return Array.from({ length: 4 }, (_, i) => ({
      x: ((i % 2) === 0 ? 1 : -1) * 0.85,
      y: 13 + i * 1.2,
      z: (i - 1.5) * 2.2,
      phase: i * 1.4,
      id: i
    }));
  }, []);

  const dummyVecs = useMemo(
    () => ({
      start: new THREE.Vector3(),
      end: new THREE.Vector3(),
      next: new THREE.Vector3(),
      mid: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      up: new THREE.Vector3(0, 1, 0)
    }),
    []
  );

  useFrame(({ clock }) => {
    if (!active) return;
    const t = clock.getElapsedTime();

    scouts.forEach((s, idx) => {
      const a = t * s.speed + s.angleOffset;
      const aNext = a + 0.08;

      const x = Math.cos(a) * s.radius;
      const y = s.height + Math.sin(t * 6.5 + idx) * 1.7;
      const z = s.zShift + Math.sin(a) * (s.radius * 0.75);

      const nx = Math.cos(aNext) * s.radius;
      const ny = s.height + Math.sin(t * 6.5 + idx + 0.25) * 1.7;
      const nz = s.zShift + Math.sin(aNext) * (s.radius * 0.75);

      const scoutObj = squadRef.current?.children[idx];
      if (scoutObj) {
        scoutObj.position.set(x, y, z);
        dummyVecs.next.set(nx, ny, nz);
        scoutObj.lookAt(dummyVecs.next);
        scoutObj.rotateZ(Math.sin(t * 4 + idx) * 0.45);
      }

      const cableObj = cablesRef.current?.children[idx];
      if (cableObj) {
        dummyVecs.start.set(0, s.anchorY, s.anchorZ);
        dummyVecs.end.set(x, y, z);
        dummyVecs.mid.addVectors(dummyVecs.start, dummyVecs.end).multiplyScalar(0.5);
        dummyVecs.dir.subVectors(dummyVecs.end, dummyVecs.start);
        const dist = dummyVecs.dir.length();

        cableObj.position.copy(dummyVecs.mid);
        cableObj.scale.set(1, Math.max(0.01, dist), 1);
        if (dist > 0.001) {
          cableObj.quaternion.setFromUnitVectors(dummyVecs.up, dummyVecs.dir.normalize());
        }
      }
    });

    blasts.forEach((b, idx) => {
      const blastObj = blastsRef.current?.children[idx];
      if (!blastObj) return;
      const cycle = (t * 1.5 + b.phase) % 1;
      const win = cycle < 0.25 ? cycle / 0.25 : 0;
      const scale = win > 0 ? 0.25 + win * 1.45 : 0.001;
      blastObj.scale.set(scale, scale, scale);
      blastObj.material.opacity = win > 0 ? (1 - win) * 0.9 : 0;
    });
  });

  if (!active) return null;

  return (
    <group>
      {/* 8 Articulated Survey Corps Figurines */}
      <group ref={squadRef}>
        {scouts.map((s) => (
          <group key={s.id} scale={0.42}>
            {/* Head */}
            <mesh position={[0, 1.35, 0.25]}>
              <sphereGeometry args={[0.32, 10, 10]} />
              <meshStandardMaterial color="#f1c29b" roughness={0.6} />
            </mesh>
            {/* Torso (Survey Corps Jacket) */}
            <mesh position={[0, 0.65, 0.1]} rotation={[0.35, 0, 0]}>
              <capsuleGeometry args={[0.26, 0.65, 4, 8]} />
              <meshStandardMaterial color="#3f2e21" roughness={0.7} />
            </mesh>
            {/* Flowing Emerald Survey Corps Cloak */}
            <mesh position={[0, 0.72, -0.25]} rotation={[-0.65, 0, 0]}>
              <coneGeometry args={[0.68, 1.65, 7, 1, true]} />
              <meshStandardMaterial color="#15803d" side={THREE.DoubleSide} roughness={0.8} />
            </mesh>
            {/* ODM Hip Scabbards */}
            <mesh position={[-0.36, 0.2, -0.15]} rotation={[-0.8, 0, 0.15]}>
              <boxGeometry args={[0.14, 0.18, 1.1]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0.36, 0.2, -0.15]} rotation={[-0.8, 0, -0.15]}>
              <boxGeometry args={[0.14, 0.18, 1.1]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Dynamic Mid-Air Legs */}
            <mesh position={[-0.16, -0.15, -0.25]} rotation={[-0.75, 0, 0.08]}>
              <capsuleGeometry args={[0.13, 0.75, 4, 6]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
            <mesh position={[0.16, -0.05, -0.05]} rotation={[-0.4, 0, -0.08]}>
              <capsuleGeometry args={[0.13, 0.75, 4, 6]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
            {/* Dual Ultrahard Steel Blades Held Forward */}
            <mesh position={[-0.42, 0.7, 0.75]} rotation={[0.5, -0.2, 0]}>
              <boxGeometry args={[0.04, 0.12, 1.45]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
            <mesh position={[0.42, 0.7, 0.75]} rotation={[0.5, 0.2, 0]}>
              <boxGeometry args={[0.04, 0.12, 1.45]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
            {/* Subtle ODM Gas Jet Trail */}
            <mesh position={[0, 0.35, -1.6]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.24, 2.4, 8]} />
              <meshBasicMaterial
                color="#e0f2fe"
                transparent
                opacity={0.45}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Razor-Thin Steel Grapple Lines Anchored to Eren's Spine */}
      <group ref={cablesRef}>
        {scouts.map((s) => (
          <mesh key={s.id}>
            <cylinderGeometry args={[0.025, 0.025, 1, 5]} />
            <meshBasicMaterial color="#cbd5e1" transparent opacity={0.55} />
          </mesh>
        ))}
      </group>

      {/* Compact Thunder Spear Sparks on Eren's Nape */}
      <group ref={blastsRef}>
        {blasts.map((b) => (
          <mesh key={b.id} position={[b.x, b.y, b.z]}>
            <sphereGeometry args={[1, 10, 10]} />
            <meshBasicMaterial
              color="#fbbf24"
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
