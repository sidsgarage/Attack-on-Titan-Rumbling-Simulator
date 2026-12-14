import React, { useMemo, useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { SkeletonUtils } from 'three-stdlib';
import * as THREE from 'three';

// Inject fiery rim-light edge glow into standard materials for dramatic silhouettes
function applyRimLight(material, rimColor = '#ff5511', rimPower = 2.4) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: new THREE.Color(rimColor) };
    shader.uniforms.uRimPower = { value: rimPower };

    shader.fragmentShader =
      `uniform vec3 uRimColor;\nuniform float uRimPower;\n` +
      shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        vec3 viewDir = normalize(vViewPosition);
        float rim = 1.0 - max(dot(viewDir, normal), 0.0);
        gl_FragColor.rgb += uRimColor * pow(rim, uRimPower) * 0.85;
        #include <dithering_fragment>
        `
      );
  };
  return material;
}

let cachedMats = null;
function getMats() {
  if (cachedMats) return cachedMats;

  // Striated Muscle Texture
  const mCanvas = document.createElement('canvas');
  mCanvas.width = 128;
  mCanvas.height = 128;
  const mCtx = mCanvas.getContext('2d');
  mCtx.fillStyle = '#6e1007';
  mCtx.fillRect(0, 0, 128, 128);

  for (let i = 0; i < 110; i++) {
    const x = Math.random() * 128;
    const w = 1 + Math.random() * 2.2;
    mCtx.fillStyle = i % 4 === 0 ? '#e04f22' : i % 3 === 0 ? '#380502' : '#9e190d';
    mCtx.fillRect(x, 0, w, 128);
  }
  mCtx.fillStyle = 'rgba(240, 215, 195, 0.25)';
  for (let y = 0; y < 128; y += 20) mCtx.fillRect(0, y, 128, 2);

  const muscleTex = new THREE.CanvasTexture(mCanvas);
  muscleTex.wrapS = THREE.RepeatWrapping;
  muscleTex.wrapT = THREE.RepeatWrapping;

  // Weathered Bone Texture
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 64;
  bCanvas.height = 64;
  const bCtx = bCanvas.getContext('2d');
  bCtx.fillStyle = '#e8dac4';
  bCtx.fillRect(0, 0, 64, 64);
  for (let j = 0; j < 45; j++) {
    bCtx.fillStyle = j % 2 === 0 ? 'rgba(110, 85, 60, 0.28)' : 'rgba(255, 250, 240, 0.32)';
    bCtx.fillRect(Math.random() * 64, 0, 1.5, 64);
  }
  const boneTex = new THREE.CanvasTexture(bCanvas);

  const boneMat = applyRimLight(
    new THREE.MeshStandardMaterial({
      map: boneTex,
      bumpMap: boneTex,
      bumpScale: 0.18,
      roughness: 0.48,
      metalness: 0.08,
      emissive: '#3b0c00',
      emissiveIntensity: 0.28
    }),
    '#ff7733',
    2.8
  );

  const muscleMat = applyRimLight(
    new THREE.MeshStandardMaterial({
      map: muscleTex,
      bumpMap: muscleTex,
      bumpScale: 0.4,
      roughness: 0.46,
      emissive: '#590800',
      emissiveIntensity: 0.5
    }),
    '#ff4400',
    2.2
  );

  cachedMats = {
    boneMat,
    muscleMat,
    hairMat: new THREE.MeshStandardMaterial({ color: '#0e0b0a', roughness: 0.92 }),
    socketMat: new THREE.MeshBasicMaterial({ color: '#070201' }),
    eyeMat: new THREE.MeshBasicMaterial({ color: '#ffe055' })
  };
  return cachedMats;
}

// Check once at startup whether user dropped custom .glb files into /public/models/
function useOptionalModel(url) {
  const [exists, setExists] = useState(false);
  useEffect(() => {
    let active = true;
    fetch(url, { method: 'HEAD' })
      .then((res) => {
        const type = res.headers.get('content-type') || '';
        if (active && res.ok && !type.includes('text/html')) setExists(true);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [url]);
  return exists;
}

function CustomFoundingGLB({ isMarching }) {
  const { scene, animations } = useGLTF('/models/founding-titan.glb');
  const clone = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const mixerRef = useRef(null);

  useEffect(() => {
    clone.traverse((child) => {
      if (child.isMesh) child.castShadow = true;
    });
    if (animations && animations.length > 0) {
      const mixer = new THREE.AnimationMixer(clone);
      mixer.clipAction(animations[0]).play();
      mixerRef.current = mixer;
    }
  }, [clone, animations]);

  useFrame((_, delta) => {
    if (mixerRef.current && isMarching) mixerRef.current.update(delta);
  });

  return <primitive object={clone} scale={[1.2, 1.2, 1.2]} />;
}

// 1. Eren's Founding Titan (Hybrid GLB or 34-Vertebrae Rim-Lit Leviathan)
export function FoundingTitan({ isMarching = true }) {
  const hasGLB = useOptionalModel('/models/founding-titan.glb');
  if (hasGLB) return <CustomFoundingGLB isMarching={isMarching} />;
  return <ProceduralFoundingTitan isMarching={isMarching} />;
}

function ProceduralFoundingTitan({ isMarching }) {
  const rootRef = useRef();
  const headRef = useRef();
  const mats = useMemo(() => getMats(), []);

  const { vertebrae, ribs, hairStrands } = useMemo(() => {
    const vList = [];
    const rList = [];
    const hList = [];

    const spineCount = 34;
    for (let i = 0; i < spineCount; i++) {
      const t = i / (spineCount - 1);
      const z = (t - 0.65) * 32;
      const arch = Math.pow(t, 0.75) * Math.sin(t * Math.PI);
      const y = 3.2 + arch * 16.5;
      const pitch = Math.cos(t * Math.PI) * 0.85;
      const scale = 0.45 + Math.sin(t * Math.PI) * 0.85;
      vList.push({ z, y, pitch, scale, id: i });

      if (i >= 4 && i <= 29) {
        const ribProgress = (i - 4) / 25;
        const ribWidth = Math.sin(ribProgress * Math.PI) * 6.8 + 1.8;
        const ribHeight = y * 0.96;
        rList.push({ z, y, ribWidth, ribHeight, id: i });
      }
    }

    for (let h = 0; h < 20; h++) {
      const angle = ((h / 19) - 0.5) * 2.6;
      hList.push({
        x: Math.sin(angle) * 1.4,
        z: 10.6 - Math.cos(angle) * 1.1,
        len: 10 + (h % 4) * 1.6,
        tiltZ: Math.sin(angle) * 0.16,
        id: h
      });
    }

    return { vertebrae: vList, ribs: rList, hairStrands: hList };
  }, []);

  useFrame(({ clock }) => {
    if (!rootRef.current) return;
    const t = clock.getElapsedTime();
    if (isMarching) {
      rootRef.current.rotation.z = Math.sin(t * 3.2) * 0.045;
      if (headRef.current) {
        headRef.current.rotation.x = Math.sin(t * 2.4) * 0.09;
        headRef.current.rotation.y = Math.cos(t * 1.8) * 0.07;
      }
    }
  });

  return (
    <group ref={rootRef}>
      {vertebrae.map((v) => (
        <group key={v.id} position={[0, v.y, v.z]} rotation={[v.pitch, 0, 0]}>
          <mesh material={mats.boneMat} scale={[v.scale, v.scale, v.scale]}>
            <cylinderGeometry args={[0.58, 0.76, 1.1, 10]} />
          </mesh>
          <mesh position={[0, 1.1 * v.scale, 0]} rotation={[-0.25, 0, 0]} material={mats.boneMat}>
            <coneGeometry args={[0.26 * v.scale, 2.2 * v.scale, 6]} />
          </mesh>
        </group>
      ))}

      {ribs.map((r) => (
        <group key={r.id} position={[0, r.y, r.z]}>
          <mesh
            position={[-r.ribWidth * 0.52, -r.ribHeight * 0.48, 0]}
            rotation={[0, 0, -0.18]}
            scale={[1, r.ribHeight / Math.max(1, r.ribWidth), 1]}
            material={mats.boneMat}
          >
            <torusGeometry args={[r.ribWidth, 0.19, 7, 18, Math.PI * 0.92]} />
          </mesh>
          <mesh
            position={[r.ribWidth * 0.52, -r.ribHeight * 0.48, 0]}
            rotation={[0, Math.PI, -0.18]}
            scale={[1, r.ribHeight / Math.max(1, r.ribWidth), 1]}
            material={mats.boneMat}
          >
            <torusGeometry args={[r.ribWidth, 0.19, 7, 18, Math.PI * 0.92]} />
          </mesh>
        </group>
      ))}

      <group ref={headRef} position={[0, 11.5, 11.2]}>
        <mesh material={mats.boneMat}>
          <sphereGeometry args={[1.05, 12, 12]} />
        </mesh>
        <mesh position={[0, -0.82, 0.35]} material={mats.boneMat}>
          <cylinderGeometry args={[0.55, 0.35, 0.85, 8]} />
        </mesh>
        <mesh position={[-0.4, 0.1, 0.92]} material={mats.socketMat}>
          <sphereGeometry args={[0.25, 8, 8]} />
        </mesh>
        <mesh position={[0.4, 0.1, 0.92]} material={mats.socketMat}>
          <sphereGeometry args={[0.25, 8, 8]} />
        </mesh>
        <mesh position={[-0.4, 0.1, 1.08]} material={mats.eyeMat}>
          <sphereGeometry args={[0.09, 6, 6]} />
        </mesh>
        <mesh position={[0.4, 0.1, 1.08]} material={mats.eyeMat}>
          <sphereGeometry args={[0.09, 6, 6]} />
        </mesh>
        <mesh position={[-1.8, -4.5, -0.4]} rotation={[0.18, 0, 0.14]} material={mats.boneMat}>
          <cylinderGeometry args={[0.22, 0.1, 7.8, 7]} />
        </mesh>
        <mesh position={[1.8, -4.5, -0.4]} rotation={[0.18, 0, -0.14]} material={mats.boneMat}>
          <cylinderGeometry args={[0.22, 0.1, 7.8, 7]} />
        </mesh>
      </group>

      {hairStrands.map((h) => (
        <mesh
          key={h.id}
          position={[h.x, 11.5 - h.len * 0.48, h.z]}
          rotation={[0.08, 0, h.tiltZ]}
          material={mats.hairMat}
        >
          <cylinderGeometry args={[0.2, 0.06, h.len, 6]} />
        </mesh>
      ))}

      <group position={[0, 8.8, -11.5]}>
        <mesh material={mats.boneMat}>
          <cylinderGeometry args={[1.6, 1.9, 1.4, 10]} />
        </mesh>
        <mesh position={[-1.7, -4.4, 0.3]} rotation={[-0.08, 0, 0]} material={mats.boneMat}>
          <cylinderGeometry args={[0.58, 0.32, 8.8, 10]} />
        </mesh>
        <mesh position={[1.7, -4.4, -0.3]} rotation={[0.08, 0, 0]} material={mats.boneMat}>
          <cylinderGeometry args={[0.58, 0.32, 8.8, 10]} />
        </mesh>
      </group>
    </group>
  );
}
function CustomColossalGLB({ position, rotation, phase, isMarching, scale }) {
  const { scene, animations } = useGLTF('/models/colossal-titan.glb');
  const clone = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const mixerRef = useRef(null);

  useEffect(() => {
    clone.traverse((child) => {
      if (child.isMesh) child.castShadow = false; // Keep crowd shadows off for 60 FPS
    });
    if (animations && animations.length > 0) {
      const mixer = new THREE.AnimationMixer(clone);
      const walkClip = animations.find((a) => a.name.toLowerCase().includes('walk')) || animations[0];
      const action = mixer.clipAction(walkClip);
      action.time = (phase * 0.37) % Math.max(0.1, walkClip.duration); // Offset stride times
      action.play();
      mixerRef.current = mixer;
    }
  }, [clone, animations, phase]);

  useFrame((_, delta) => {
    if (mixerRef.current && isMarching) mixerRef.current.update(delta);
  });

  return <primitive object={clone} position={position} rotation={rotation} scale={[scale, scale, scale]} />;
}

// 2. Colossal Wall Titan (Hybrid GLB or Sculpted Organic Rim-Lit Titan)
export function ColossalTitan({ position, rotation, phase = 0, isMarching = true, scale = 1 }) {
  const hasGLB = useOptionalModel('/models/colossal-titan.glb');
  if (hasGLB) {
    return <CustomColossalGLB position={position} rotation={rotation} phase={phase} isMarching={isMarching} scale={scale} />;
  }
  return <ProceduralColossalTitan position={position} rotation={rotation} phase={phase} isMarching={isMarching} scale={scale} />;
}

function ProceduralColossalTitan({ position, rotation, phase, isMarching, scale }) {
  const bodyRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const mats = useMemo(() => getMats(), []);

  const variant = useMemo(() => {
    const seed = Math.abs(Math.sin(phase * 12.9898));
    return {
      heightScale: scale * (0.92 + seed * 0.18),
      widthScale: scale * (0.94 + (1 - seed) * 0.16),
      hunch: 0.14 + seed * 0.08
    };
  }, [phase, scale]);

  useFrame(({ clock }) => {
    if (!bodyRef.current) return;
    const t = clock.getElapsedTime() * 6.2 + phase;

    if (isMarching) {
      const stride = Math.sin(t);
      const lift = Math.abs(Math.cos(t));

      bodyRef.current.position.y = lift * 0.32;
      bodyRef.current.rotation.z = stride * 0.08;
      bodyRef.current.rotation.y = stride * 0.07;

      if (leftLegRef.current) leftLegRef.current.rotation.x = stride * 0.6;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -stride * 0.6;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -stride * 0.48;
      if (rightArmRef.current) rightArmRef.current.rotation.x = stride * 0.48;
    } else {
      const breath = Math.sin(clock.getElapsedTime() * 1.8 + phase);
      bodyRef.current.position.y = breath * 0.06;
    }
  });

  return (
    <group position={position} rotation={rotation} scale={[variant.widthScale, variant.heightScale, variant.widthScale]}>
      <group ref={bodyRef} rotation={[variant.hunch, 0, 0]}>
        {/* Sculpted Broad Pectoral & Back Musculature */}
        <mesh position={[0, 5.35, 0.1]} scale={[1.25, 1.35, 0.78]} material={mats.muscleMat}>
          <sphereGeometry args={[1.05, 12, 12]} />
        </mesh>

        {/* Exposed Sternum & Curved Ribcage Struts */}
        <mesh position={[0, 5.5, 0.76]} material={mats.boneMat}>
          <cylinderGeometry args={[0.1, 0.08, 1.75, 6]} />
        </mesh>
        <mesh position={[0, 5.75, 0.32]} rotation={[Math.PI / 2, 0, 0]} scale={[1.2, 0.68, 1]} material={mats.boneMat}>
          <torusGeometry args={[0.72, 0.07, 6, 14, Math.PI]} />
        </mesh>
        <mesh position={[0, 5.25, 0.3]} rotation={[Math.PI / 2, 0, 0]} scale={[1.1, 0.65, 1]} material={mats.boneMat}>
          <torusGeometry args={[0.68, 0.07, 6, 14, Math.PI]} />
        </mesh>
        <mesh position={[0, 4.75, 0.28]} rotation={[Math.PI / 2, 0, 0]} scale={[0.98, 0.62, 1]} material={mats.boneMat}>
          <torusGeometry args={[0.62, 0.07, 6, 14, Math.PI]} />
        </mesh>

        {/* Tapered Muscular Abdomen & Pelvis */}
        <mesh position={[0, 3.7, 0]} material={mats.muscleMat}>
          <cylinderGeometry args={[0.78, 0.68, 1.45, 10]} />
        </mesh>
        <mesh position={[0, 3.05, 0]} scale={[1.05, 0.65, 0.85]} material={mats.muscleMat}>
          <sphereGeometry args={[0.82, 10, 10]} />
        </mesh>

        {/* Gaunt Skinless Skull + Sunken Sockets + Exposed Jaw */}
        <group position={[0, 7.05, 0.25]}>
          <mesh scale={[0.92, 1.12, 1.05]} material={mats.muscleMat}>
            <sphereGeometry args={[0.54, 12, 12]} />
          </mesh>
          <mesh position={[0, -0.38, 0.16]} material={mats.boneMat}>
            <cylinderGeometry args={[0.26, 0.2, 0.44, 7]} />
          </mesh>
          <mesh position={[-0.2, 0.05, 0.46]} material={mats.socketMat}>
            <sphereGeometry args={[0.14, 6, 6]} />
          </mesh>
          <mesh position={[0.2, 0.05, 0.46]} material={mats.socketMat}>
            <sphereGeometry args={[0.14, 6, 6]} />
          </mesh>
          <mesh position={[-0.2, 0.05, 0.56]} material={mats.eyeMat}>
            <sphereGeometry args={[0.07, 6, 6]} />
          </mesh>
          <mesh position={[0.2, 0.05, 0.56]} material={mats.eyeMat}>
            <sphereGeometry args={[0.07, 6, 6]} />
          </mesh>
        </group>

        {/* Left Deltoid + Tapered Bicep/Forearm */}
        <group ref={leftArmRef} position={[-1.42, 6.1, 0.1]}>
          <mesh material={mats.muscleMat}>
            <sphereGeometry args={[0.52, 10, 10]} />
          </mesh>
          <mesh position={[0, -1.1, 0]} rotation={[0, 0, 0.06]} material={mats.muscleMat}>
            <cylinderGeometry args={[0.42, 0.3, 2.0, 9]} />
          </mesh>
          <mesh position={[-0.08, -2.9, 0.1]} rotation={[-0.12, 0, 0.04]} material={mats.muscleMat}>
            <cylinderGeometry args={[0.31, 0.19, 2.1, 9]} />
          </mesh>
        </group>

        {/* Right Deltoid + Tapered Bicep/Forearm */}
        <group ref={rightArmRef} position={[1.42, 6.1, 0.1]}>
          <mesh material={mats.muscleMat}>
            <sphereGeometry args={[0.52, 10, 10]} />
          </mesh>
          <mesh position={[0, -1.1, 0]} rotation={[0, 0, -0.06]} material={mats.muscleMat}>
            <cylinderGeometry args={[0.42, 0.3, 2.0, 9]} />
          </mesh>
          <mesh position={[0.08, -2.9, 0.1]} rotation={[-0.12, 0, -0.04]} material={mats.muscleMat}>
            <cylinderGeometry args={[0.31, 0.19, 2.1, 9]} />
          </mesh>
        </group>

        {/* Left Tapered Thigh + Calf */}
        <group ref={leftLegRef} position={[-0.55, 2.95, 0]}>
          <mesh position={[0, -0.8, 0]} material={mats.muscleMat}>
            <cylinderGeometry args={[0.52, 0.38, 1.6, 10]} />
          </mesh>
          <mesh position={[0, -2.25, -0.05]} material={mats.muscleMat}>
            <cylinderGeometry args={[0.4, 0.28, 1.55, 10]} />
          </mesh>
        </group>

        {/* Right Tapered Thigh + Calf */}
        <group ref={rightLegRef} position={[0.55, 2.95, 0]}>
          <mesh position={[0, -0.8, 0]} material={mats.muscleMat}>
            <cylinderGeometry args={[0.52, 0.38, 1.6, 10]} />
          </mesh>
          <mesh position={[0, -2.25, -0.05]} material={mats.muscleMat}>
            <cylinderGeometry args={[0.4, 0.28, 1.55, 10]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
