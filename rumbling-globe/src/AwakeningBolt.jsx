import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createJaggedBoltGeometry(startPos, endPos, segments, jitter, radius) {
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = new THREE.Vector3().lerpVectors(startPos, endPos, t);

    // Taper jitter to zero at the sky origin and ground impact point
    const envelope = Math.sin(t * Math.PI);
    if (i > 0 && i < segments) {
      pt.x += (Math.random() - 0.5) * jitter * envelope;
      pt.z += (Math.random() - 0.5) * jitter * envelope;
    }
    points.push(pt);
  }
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, segments * 2, radius, 6, false);
}

export default function AwakeningBolt({ active = false }) {
  const timerRef = useRef(0);
  const wasActiveRef = useRef(false);
  const boltsGroupRef = useRef();
  const domeRef = useRef();
  const ringRef = useRef();
  const lightRef = useRef();

  // Build 1 massive central bolt (Eren) + 4 surrounding Wall Titan bolts
  const boltSpecs = useMemo(() => {
    const configs = [
      { start: new THREE.Vector3(0, 95, 0), end: new THREE.Vector3(0, 1.5, 0), jitter: 6.5, coreR: 0.42, glowR: 1.35, delay: 0.0 },
      { start: new THREE.Vector3(-14, 88, 9), end: new THREE.Vector3(-8.5, 0.5, 3.5), jitter: 5.2, coreR: 0.24, glowR: 0.85, delay: 0.06 },
      { start: new THREE.Vector3(15, 90, 8), end: new THREE.Vector3(9.0, 0.5, 3.0), jitter: 5.5, coreR: 0.26, glowR: 0.90, delay: 0.11 },
      { start: new THREE.Vector3(-11, 86, -12), end: new THREE.Vector3(-6.5, 0.5, -5.5), jitter: 4.8, coreR: 0.22, glowR: 0.78, delay: 0.16 },
      { start: new THREE.Vector3(12, 89, -11), end: new THREE.Vector3(7.5, 0.5, -5.0), jitter: 5.0, coreR: 0.23, glowR: 0.82, delay: 0.09 }
    ];

    return configs.map((cfg, idx) => ({
      id: idx,
      delay: cfg.delay,
      coreGeo: createJaggedBoltGeometry(cfg.start, cfg.end, 18, cfg.jitter, cfg.coreR),
      glowGeo: createJaggedBoltGeometry(cfg.start, cfg.end, 18, cfg.jitter, cfg.glowR)
    }));
  }, []);

  // Clean up GPU geometries on unmount
  useEffect(() => {
    return () => {
      boltSpecs.forEach((b) => {
        b.coreGeo.dispose();
        b.glowGeo.dispose();
      });
    };
  }, [boltSpecs]);

  // Reset strike timer each time awakening triggers
  useEffect(() => {
    if (active && !wasActiveRef.current) {
      timerRef.current = 0;
    }
    wasActiveRef.current = active;
  }, [active]);
  useFrame((_, delta) => {
    if (!active) return;

    timerRef.current += delta;
    const t = timerRef.current;
    const totalDuration = 1.85;

    if (t > totalDuration) {
      if (boltsGroupRef.current) boltsGroupRef.current.visible = false;
      if (domeRef.current) domeRef.current.visible = false;
      if (ringRef.current) ringRef.current.visible = false;
      if (lightRef.current) lightRef.current.intensity = 0;
      return;
    }

    // High-frequency anime lightning strobe flicker during first 0.9s, then rapid decay
    const strobe = t < 0.85 ? (Math.sin(t * 75) > -0.35 ? 1 : 0.25) : 1;
    const fadeOut = t < 0.75 ? 1 : Math.max(0, 1 - (t - 0.75) / 1.1);
    const masterAlpha = strobe * fadeOut;

    if (boltsGroupRef.current) {
      boltsGroupRef.current.visible = true;
      boltsGroupRef.current.children.forEach((boltPair, idx) => {
        const delay = boltSpecs[idx]?.delay || 0;
        const localT = t - delay;
        if (localT < 0) {
          boltPair.visible = false;
          return;
        }
        boltPair.visible = true;
        const coreMesh = boltPair.children[0];
        const glowMesh = boltPair.children[1];
        if (coreMesh?.material) coreMesh.material.opacity = Math.min(1, masterAlpha * 1.1);
        if (glowMesh?.material) glowMesh.material.opacity = masterAlpha * 0.65;
      });
    }

    // Expanding Golden Transformation Dome
    if (domeRef.current) {
      domeRef.current.visible = true;
      const domeProgress = Math.min(1, t / 1.4);
      const easeOut = 1 - Math.pow(1 - domeProgress, 3);
      const domeScale = 1 + easeOut * 26;
      domeRef.current.scale.set(domeScale, domeScale * 0.75, domeScale);
      domeRef.current.material.opacity = Math.max(0, (1 - domeProgress) * 0.42);
    }

    // Expanding Seismic Ground Shockwave Ring
    if (ringRef.current) {
      ringRef.current.visible = true;
      const ringProgress = Math.min(1, t / 1.65);
      const ringEase = 1 - Math.pow(1 - ringProgress, 2.5);
      const ringScale = 1 + ringEase * 36;
      ringRef.current.scale.set(ringScale, ringScale, 1);
      ringRef.current.material.opacity = Math.max(0, (1 - ringProgress) * 0.85);
    }

    // Blinding Golden Point Light Flash
    if (lightRef.current) {
      lightRef.current.intensity = masterAlpha * 180;
    }
  });

  if (!active) return null;

  return (
    <group>
      <pointLight ref={lightRef} color="#fde047" intensity={0} distance={95} position={[0, 14, 0]} />

      {/* 5 Jagged Transformation Lightning Bolts */}
      <group ref={boltsGroupRef}>
        {boltSpecs.map((b) => (
          <group key={b.id}>
            {/* White-Hot Inner Core */}
            <mesh geometry={b.coreGeo}>
              <meshBasicMaterial
                color="#ffffff"
                transparent
                opacity={0}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
            {/* Golden-Amber Outer Plasma Sheath */}
            <mesh geometry={b.glowGeo}>
              <meshBasicMaterial
                color="#facc15"
                transparent
                opacity={0}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Expanding Golden Energy Dome */}
      <mesh ref={domeRef}>
        <sphereGeometry args={[1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial
          color="#fde047"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Expanding Surface Seismic Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.35, 0]}>
        <ringGeometry args={[0.82, 1.0, 48]} />
        <meshBasicMaterial
          color="#fef08a"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
