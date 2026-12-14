import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function AllianceBarrage({ active, isLandTarget = true, progress = 0, progressRef }) {

  const shellCount = 12;
  const shellsRef = useRef();
  const flashesRef = useRef();

  // Only engage when approaching a real land target (final 32% of the march)
  const shouldFire = active && isLandTarget && progress >= 0.68 && progress < 0.99;

  const shellData = useMemo(() => {
    return Array.from({ length: shellCount }, (_, i) => ({
      cycle: (i / shellCount) * 1.6,
      speed: 1.1 + (i % 3) * 0.22,
      // Coastal artillery positions anchored ahead of the vanguard
      batteryX: (Math.random() - 0.5) * 24,
      batteryZ: 18 + Math.random() * 10,
      impactX: (Math.random() - 0.5) * 18,
      impactY: 2.0 + Math.random() * 6.5,
      impactZ: 1.5 + (Math.random() - 0.5) * 4,
      arcHeight: 2.8 + Math.random() * 2.5
    }));
  }, []);

    const dummy = useMemo(() => new THREE.Object3D(), []);
    const posVec = useMemo(() => new THREE.Vector3(), []);
    const nextVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (!shellsRef.current || !flashesRef.current) return;

    const currentProgress = progressRef ? progressRef.current : progress;
    const isFiring = active && isLandTarget && currentProgress >= 0.68 && currentProgress < 0.99;

    for (let i = 0; i < shellCount; i++) {
      if (!isFiring) {
        dummy.scale.set(0, 0, 0);

        dummy.updateMatrix();
        shellsRef.current.setMatrixAt(i, dummy.matrix);
        flashesRef.current.setMatrixAt(i, dummy.matrix);
        continue;
      }

      const s = shellData[i];
      s.cycle += delta * s.speed;

      if (s.cycle >= 1.45) {
        s.cycle = 0;
        s.batteryX = (Math.random() - 0.5) * 24;
        s.batteryZ = 18 + Math.random() * 10;
        s.impactX = (Math.random() - 0.5) * 18;
        s.impactY = 2.0 + Math.random() * 6.5;
        s.impactZ = 1.5 + (Math.random() - 0.5) * 4;
      }

      if (s.cycle <= 1.0) {
        const t = s.cycle;
        const tNext = Math.min(1, t + 0.04);

        posVec.set(
          THREE.MathUtils.lerp(s.batteryX, s.impactX, t),
          0.3 + s.impactY * t + Math.sin(t * Math.PI) * s.arcHeight,
          THREE.MathUtils.lerp(s.batteryZ, s.impactZ, t)
        );

        nextVec.set(
          THREE.MathUtils.lerp(s.batteryX, s.impactX, tNext),
          0.3 + s.impactY * tNext + Math.sin(tNext * Math.PI) * s.arcHeight,
          THREE.MathUtils.lerp(s.batteryZ, s.impactZ, tNext)
        );

        dummy.position.copy(posVec);
        dummy.lookAt(nextVec);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        shellsRef.current.setMatrixAt(i, dummy.matrix);

        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        flashesRef.current.setMatrixAt(i, dummy.matrix);
      } else {
        const burstT = (s.cycle - 1.0) / 0.45;
        const burstScale = Math.max(0, (1 - burstT) * 1.65);

        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        shellsRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(s.impactX, s.impactY, s.impactZ);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(burstScale, burstScale, burstScale);
        dummy.updateMatrix();
        flashesRef.current.setMatrixAt(i, dummy.matrix);
      }
    }

    shellsRef.current.instanceMatrix.needsUpdate = true;
    flashesRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={shellsRef} args={[null, null, shellCount]}>
        <boxGeometry args={[0.09, 0.09, 1.1]} />
        <meshBasicMaterial color="#fde047" transparent opacity={0.85} blending={THREE.AdditiveBlending} />
      </instancedMesh>
      <instancedMesh ref={flashesRef} args={[null, null, shellCount]}>
        <sphereGeometry args={[0.5, 8, 8]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0.75} blending={THREE.AdditiveBlending} />
      </instancedMesh>
    </group>
  );
}
