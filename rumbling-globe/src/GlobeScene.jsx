import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import ThreeGlobe from 'three-globe';
import AwakeningBolt from './AwakeningBolt';
import ParadisHumanEren from './ParadisHumanEren';
import * as THREE from 'three';
import gsap from 'gsap';
import { FoundingTitan, ColossalTitan } from './Titans';
import ScoutSquad from './ScoutSquad';
import { soundEngine } from './soundEngine';
import PathsRealm from './PathsRealm';
import AllianceBarrage from './AllianceBarrage';

const GLOBE_RADIUS = 100;
const JAPAN_COORDS = { lat: 36.2048, lng: 138.2529 };

export default function GlobeScene({
  targetCoords,
  isSpeaking = false,
  isTransformed = false,
  cameraMode,
  lightMode,
  pathsMode = false,
  isLandTarget = true,
  marchSpeed = 1,
  isHalted = false,
  scoutsActive = false,
  onStatsUpdate,
  onHoverCoords,
  onMapClick
}) {
  const globeRef = useRef();
  const controlsRef = useRef();
  const cloudsRef = useRef();
  const sunLightRef = useRef();
  const ambientLightRef = useRef();
  const pointerDownPos = useRef({ x: 0, y: 0 });
  const liveTitanPosRef = useRef(null);
  const userDraggingRef = useRef(false);
  const [japanVec, setJapanVec] = useState(null);
  const [marchData, setMarchData] = useState(null);
  const targetVec = useMemo(() => {
  if (!targetCoords || !globeRef.current) return null;
  const raw = globeRef.current.getCoords(targetCoords.lat, targetCoords.lng, 0);
  return new THREE.Vector3(raw.x, raw.y, raw.z);
}, [targetCoords]);
  const { scene, camera } = useThree();

  useEffect(() => {
    const cdnRoot = ['https:/', 'unpkg.com', 'three-globe', 'example', 'img'].join('/');
    const texLoader = new THREE.TextureLoader();

    const globe = new ThreeGlobe()
      .globeImageUrl(cdnRoot + '/earth-blue-marble.jpg')
      .bumpImageUrl(cdnRoot + '/earth-topology.png')
      .showAtmosphere(true)
      .atmosphereColor('#59a8ff')
      .atmosphereAltitude(0.15);

    const globeMat = globe.globeMaterial();
    globeMat.bumpScale = 2.2;
    texLoader.load(cdnRoot + '/earth-water.png', (waterTex) => {
      globeMat.specularMap = waterTex;
      globeMat.specular = new THREE.Color('#2b4a6f');
      globeMat.shininess = 18;
      globeMat.needsUpdate = true;
    });

    globeRef.current = globe;
    scene.add(globe);

    const cloudGeom = new THREE.SphereGeometry(GLOBE_RADIUS + 0.65, 64, 64);
    const cloudMat = new THREE.MeshPhongMaterial({
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });
    texLoader.load(cdnRoot + '/earth-clouds.png', (cloudTex) => {
      cloudMat.map = cloudTex;
      cloudMat.needsUpdate = true;
    });
    const cloudMesh = new THREE.Mesh(cloudGeom, cloudMat);
    cloudsRef.current = cloudMesh;
    scene.add(cloudMesh);

    // Orient initial camera toward Japan
    const jRaw = globe.getCoords(JAPAN_COORDS.lat, JAPAN_COORDS.lng, 0);
    const jVec = new THREE.Vector3(jRaw.x, jRaw.y, jRaw.z);
    setJapanVec(jVec);

    const initialCam = jVec.clone().normalize().multiplyScalar(230);
    camera.position.copy(initialCam);
    if (controlsRef.current) controlsRef.current.update();

    return () => {
      scene.remove(globe);
      scene.remove(cloudMesh);
    };
  }, [scene, camera]);

   // 2. Update Earth Texture & Sun Lighting when Light Mode changes (Live / Day / Night)
  useEffect(() => {
    if (!globeRef.current || !sunLightRef.current || !ambientLightRef.current) return;
    const cdnRoot = ['https:/', 'unpkg.com', 'three-globe', 'example', 'img'].join('/');
    const globeMat = globeRef.current.globeMaterial();

    if (isSpeaking) {
      globeRef.current.globeImageUrl(cdnRoot + '/earth-night.jpg').atmosphereColor('#7dd3fc');
      sunLightRef.current.intensity = 0.25;
      ambientLightRef.current.intensity = 0.75;
      globeMat.specular = new THREE.Color('#1e3a8a');
      globeMat.shininess = 25;
      if (cloudsRef.current) cloudsRef.current.material.opacity = 0.14;
      return;
    }

    if (lightMode === 'night') {
      globeRef.current.globeImageUrl(cdnRoot + '/earth-night.jpg').atmosphereColor('#ff4500');
      sunLightRef.current.intensity = 0.15;
      ambientLightRef.current.intensity = 1.15;
      globeMat.specular = new THREE.Color('#000000');
      globeMat.shininess = 0;
      if (cloudsRef.current) cloudsRef.current.material.opacity = 0.08;
    } else if (lightMode === 'day') {
      globeRef.current.globeImageUrl(cdnRoot + '/earth-blue-marble.jpg').atmosphereColor('#59a8ff');
      sunLightRef.current.intensity = 2.6;
      ambientLightRef.current.intensity = 1.5;
      globeMat.specular = new THREE.Color('#2b4a6f');
      globeMat.shininess = 18;
      if (cloudsRef.current) cloudsRef.current.material.opacity = 0.42;
    } else {
      globeRef.current.globeImageUrl(cdnRoot + '/earth-blue-marble.jpg').atmosphereColor('#4d9fff');
      const now = new Date();
      const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60;
      const sunLng = (12 - utcHours) * 15;
      const sunRaw = globeRef.current.getCoords(10, sunLng, 0);
      const sunDir = new THREE.Vector3(sunRaw.x, sunRaw.y, sunRaw.z).normalize().multiplyScalar(300);
      sunLightRef.current.position.copy(sunDir);
      sunLightRef.current.intensity = 2.9;
      ambientLightRef.current.intensity = 0.45;
      globeMat.specular = new THREE.Color('#2b4a6f');
      globeMat.shininess = 18;
      if (cloudsRef.current) cloudsRef.current.material.opacity = 0.35;
    }
  }, [lightMode,isSpeaking]);

  // Slowly drift the 3D cloud layer + keep Day mode sun facing camera
  useFrame((_, delta) => {
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.008;
    }
    if (lightMode === 'day' && !isSpeaking && sunLightRef.current) {
      sunLightRef.current.position.copy(camera.position);
    }
  });

  // 3. Trigger Rumbling from Japan -> Target & handle camera flight or turn live from current march position!
  useEffect(() => {
    if (!targetCoords || !globeRef.current || !japanVec) return;

    const endRaw = globeRef.current.getCoords(targetCoords.lat, targetCoords.lng, 0);
    const endVec = new THREE.Vector3(endRaw.x, endRaw.y, endRaw.z);

    // If Titans are already marching, pivot smoothly from their current spot!
    const originVec = liveTitanPosRef.current ? liveTitanPosRef.current.clone() : japanVec.clone();

    setMarchData({ startVec: originVec, endVec, key: Date.now() });
    userDraggingRef.current = false;
    gsap.killTweensOf(camera.position);

    if (cameraMode === 'target' && !isSpeaking) {
      const camPos = endVec.clone().normalize().multiplyScalar(215);
      gsap.to(camera.position, {
        x: camPos.x,
        y: camPos.y,
        z: camPos.z,
        duration: 1.8,
        ease: 'power3.inOut',
        onUpdate: () => {
          if (controlsRef.current) controlsRef.current.update();
        }
      });
    }
  }, [targetCoords, japanVec, camera, cameraMode, isSpeaking]);

  const handlePointerDown = (event) => {
    pointerDownPos.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event) => {
    event.stopPropagation();
    const dx = event.clientX - pointerDownPos.current.x;
    const dy = event.clientY - pointerDownPos.current.y;
    if (Math.sqrt(dx * dx + dy * dy) < 8 && event.intersections?.length > 0 && globeRef.current) {
      const geo = globeRef.current.toGeoCoords(event.intersections[0].point);
      onMapClick({ lat: geo.lat, lng: geo.lng });
    }
  };

  return (
    <group>
      <ambientLight ref={ambientLightRef} intensity={0.6} />
      <directionalLight ref={sunLightRef} position={[200, 120, 200]} intensity={2.6} />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        minDistance={125}
        maxDistance={400}
        onStart={() => {
          // Immediately yield control to user drag without fighting GSAP or Follow mode
          userDraggingRef.current = true;
          gsap.killTweensOf(camera.position);
        }}
      />

         <mesh
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerMove={(e) => {
          if (onHoverCoords && globeRef.current && e.intersections?.length > 0) {
            const geo = globeRef.current.toGeoCoords(e.intersections[0].point);
            onHoverCoords({ lat: geo.lat, lng: geo.lng });
          }
        }}
        onPointerOut={() => onHoverCoords && onHoverCoords(null)}
      >
        <sphereGeometry args={[GLOBE_RADIUS + 0.4, 64, 64]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.FrontSide} />
      </mesh>
      {targetVec && <TargetPin position={targetVec} />}
  {japanVec && (!marchData || !isTransformed) && (
    <DormantJapanWall
      position={japanVec}
      pathsMode={pathsMode}
      isSpeaking={isSpeaking}
      scoutsActive={scoutsActive}
    />
   )}
      {marchData && isTransformed && (
        <RumblingWave

          key={marchData.key}
          startVec={marchData.startVec}
          endVec={marchData.endVec}
          cameraMode={cameraMode}
          controlsRef={controlsRef}
          userDraggingRef={userDraggingRef}
          liveTitanPosRef={liveTitanPosRef}
          pathsMode={pathsMode}
          isLandTarget={isLandTarget}
          marchSpeed={marchSpeed}
          isHalted={isHalted}
          isSpeaking={isSpeaking}
          isTransformed={isTransformed}
          scoutsActive={scoutsActive}
          onStatsUpdate={onStatsUpdate}
        />
      )}

    </group>
  );
}

function TargetPin({ position }) {
  const ringRef = useRef();
  const quaternion = useMemo(() => {
    const normal = position.clone().normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
  }, [position]);

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const pulse = (clock.getElapsedTime() * 0.85) % 1;
    const scale = 1 + pulse * 3.4;
    ringRef.current.scale.set(scale, scale, 1);
    ringRef.current.material.opacity = (1 - pulse) * 0.9;
  });

  return (
    <group position={position} quaternion={quaternion}>
      {/* Glowing Core Beacon */}
      <mesh position={[0, 0.45, 0]}>
        <sphereGeometry args={[1.15, 16, 16]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
      {/* Vertical Laser Vector Spire */}
      <mesh position={[0, 4.5, 0]}>
        <cylinderGeometry args={[0.12, 0.35, 8, 12]} />
        <meshBasicMaterial color="#fb923c" transparent opacity={0.65} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      {/* Expanding Tactical Lock-On Pulse Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.35, 0]}>
        <ringGeometry args={[1.4, 2.0, 32]} />
        <meshBasicMaterial color="#f97316" transparent opacity={0.85} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
}



function DormantJapanWall({ position, pathsMode = false, isSpeaking = false, scoutsActive = false }) {
  const ringCount = 26;
  const ringRadius = 7.5;

  const quaternion = useMemo(() => {
    const normal = position.clone().normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
  }, [position]);

  const wallTitans = useMemo(() => {
    const items = [];
    for (let i = 0; i < ringCount; i++) {
      const angle = (i / ringCount) * Math.PI * 2;
      items.push({
        x: Math.cos(angle) * ringRadius,
        z: Math.sin(angle) * ringRadius,
        rotY: Math.atan2(Math.cos(angle), Math.sin(angle)),
        phase: i * 0.4
      });
    }
    return items;
  }, []);

  return (
  <group position={position} quaternion={quaternion}>
    <group scale={isSpeaking ? 1.38 : 1}>
      <PathsRealm active={pathsMode || isSpeaking} isSpeechDimension={isSpeaking} />
    </group>
    <ParadisHumanEren scoutsActive={scoutsActive} ScoutSquadComponent={ScoutSquad} />
  </group>
);


}
function RumblingWave({
  startVec,
  endVec,
  cameraMode,
  controlsRef,
  userDraggingRef,
  liveTitanPosRef,
  pathsMode = false,
  isLandTarget = true,
  marchSpeed = 1,
  isHalted = false,
  isSpeaking = false,
  isTransformed = false,
  scoutsActive = false,
  onStatsUpdate
}) {
  const waveRootRef = useRef();
  const groupRef = useRef();
  const shockwaveRef = useRef();
  const progressRef = useRef(0);
  const impactTriggered = useRef(false);
  const { camera } = useThree();

  const phalanxOffsets = useMemo(() => {
    const list = [];
    const cols = [-12, -9.6, -7.2, -4.8, -2.4, 0, 2.4, 4.8, 7.2, 9.6, 12];
    const rows = [2.5, -0.5, -3.5];
    rows.forEach((z, rIdx) => {
      cols.forEach((x, cIdx) => {
        if (rIdx === 0 && x === 0) return;
        list.push({ x: x + (rIdx % 2) * 0.6, z, id: `${rIdx}-${cIdx}` });
      });
    });
    return list;
  }, []);

  const { ribbonMesh, steamPoints, velocities } = useMemo(() => {
    const steps = 100;
    const halfWidth = 13.5;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const center = new THREE.Vector3().lerpVectors(startVec, endVec, t).normalize().multiplyScalar(GLOBE_RADIUS + 0.22);
      const nextT = Math.min(1, t + 0.01);
      const nextCenter = new THREE.Vector3().lerpVectors(startVec, endVec, nextT).normalize().multiplyScalar(GLOBE_RADIUS + 0.22);

      const up = center.clone().normalize();
      let forward = nextCenter.clone().sub(center);
      if (forward.lengthSq() < 0.00001) {
        const prevCenter = new THREE.Vector3().lerpVectors(startVec, endVec, Math.max(0, t - 0.01)).normalize().multiplyScalar(GLOBE_RADIUS + 0.22);
        forward = center.clone().sub(prevCenter);
      }
      forward.normalize();

      const right = new THREE.Vector3().crossVectors(up, forward).normalize();

      const leftEdge = center.clone().addScaledVector(right, -halfWidth).normalize().multiplyScalar(GLOBE_RADIUS + 0.22);
      const rightEdge = center.clone().addScaledVector(right, halfWidth).normalize().multiplyScalar(GLOBE_RADIUS + 0.22);
      positions.push(leftEdge.x, leftEdge.y, leftEdge.z, rightEdge.x, rightEdge.y, rightEdge.z);
      uvs.push(0, t * 10, 1, t * 10);

      if (i < steps) {
        const base = i * 2;
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }

    const trailCanvas = document.createElement('canvas');
    trailCanvas.width = 128;
    trailCanvas.height = 128;
    const tCtx = trailCanvas.getContext('2d');
    const hGrad = tCtx.createLinearGradient(0, 0, 128, 0);
    hGrad.addColorStop(0, 'rgba(15, 4, 0, 0)');
    hGrad.addColorStop(0.12, 'rgba(255, 85, 0, 0.92)');
    hGrad.addColorStop(0.32, 'rgba(38, 12, 4, 0.94)');
    hGrad.addColorStop(0.5, 'rgba(95, 25, 5, 0.95)');
    hGrad.addColorStop(0.68, 'rgba(38, 12, 4, 0.94)');
    hGrad.addColorStop(0.88, 'rgba(255, 85, 0, 0.92)');
    hGrad.addColorStop(1, 'rgba(15, 4, 0, 0)');
    tCtx.fillStyle = hGrad;
    tCtx.fillRect(0, 0, 128, 128);

    for (let j = 0; j < 65; j++) {
      tCtx.fillStyle = j % 3 === 0 ? 'rgba(255, 170, 40, 0.8)' : 'rgba(25, 5, 0, 0.9)';
      tCtx.fillRect(18 + Math.random() * 92, Math.random() * 128, 2 + Math.random() * 5, 6 + Math.random() * 16);
    }

    const trailTex = new THREE.CanvasTexture(trailCanvas);
    trailTex.wrapS = THREE.ClampToEdgeWrapping;
    trailTex.wrapT = THREE.RepeatWrapping;

    const ribbonGeom = new THREE.BufferGeometry();
    ribbonGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    ribbonGeom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    ribbonGeom.setIndex(indices);
    ribbonGeom.setDrawRange(0, 0);

    const ribbonMat = new THREE.MeshBasicMaterial({
      map: trailTex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const count = 260;
    const pPositions = new Float32Array(count * 3);
    const vels = [];
    for (let i = 0; i < count; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 26;
      pPositions[i * 3 + 1] = Math.random() * 14;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 12;
      vels.push({
        vy: 3.5 + Math.random() * 5,
        vz: -2.5 - Math.random() * 4.5,
        vx: (Math.random() - 0.5) * 1.6
      });
    }

    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));

    const pCanvas = document.createElement('canvas');
    pCanvas.width = 32;
    pCanvas.height = 32;
    const pCtx = pCanvas.getContext('2d');
    const pGrad = pCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    pGrad.addColorStop(0, 'rgba(255, 230, 190, 1)');
    pGrad.addColorStop(0.45, 'rgba(255, 95, 20, 0.75)');
    pGrad.addColorStop(1, 'rgba(255, 35, 0, 0)');
    pCtx.fillStyle = pGrad;
    pCtx.fillRect(0, 0, 32, 32);

    const pMat = new THREE.PointsMaterial({
      size: 4.0,
      map: new THREE.CanvasTexture(pCanvas),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    return {
      ribbonMesh: new THREE.Mesh(ribbonGeom, ribbonMat),
      steamPoints: new THREE.Points(pGeom, pMat),
      velocities: vels
    };
  }, [startVec, endVec]);
  useEffect(() => {
    const root = waveRootRef.current;
    const group = groupRef.current;
    if (root && group) {
      root.add(ribbonMesh);
      group.add(steamPoints);
    }
    return () => {
      if (root) root.remove(ribbonMesh);
      if (group) group.remove(steamPoints);
    };
  }, [ribbonMesh, steamPoints]);

  const targetQuaternion = useMemo(() => {
    const normal = endVec.clone().normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
  }, [endVec]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const arcAngle = startVec.clone().normalize().angleTo(endVec.clone().normalize());
    const speed = Math.max(0.06, 0.16 / Math.max(0.4, arcAngle));

    const effectiveSpeed = (isHalted || isSpeaking) ? 0 : speed * marchSpeed * (scoutsActive ? 0.25 : 1);
    progressRef.current = Math.min(1, progressRef.current + delta * effectiveSpeed);
    const t = progressRef.current;

    if (onStatsUpdate) {
      const totalArcKm = arcAngle * 6371;
      onStatsUpdate({
        distanceKm: arcAngle * 6371 * t,
        flattenedPct: Math.min(100, t * 100)
      });
    }


    const currentPos = new THREE.Vector3().lerpVectors(startVec, endVec, t).normalize().multiplyScalar(GLOBE_RADIUS);
    const nextPos = new THREE.Vector3().lerpVectors(startVec, endVec, Math.min(1, t + 0.01)).normalize().multiplyScalar(GLOBE_RADIUS);

    groupRef.current.position.copy(currentPos);
    if (liveTitanPosRef) liveTitanPosRef.current = currentPos.clone();

    const up = currentPos.clone().normalize();
    const forward = nextPos.clone().sub(currentPos).normalize();
    if (forward.lengthSq() > 0.0001) {
      const right = new THREE.Vector3().crossVectors(up, forward).normalize();
      const correctedForward = new THREE.Vector3().crossVectors(right, up).normalize();
      const rotMatrix = new THREE.Matrix4().makeBasis(right, up, correctedForward);
      groupRef.current.quaternion.setFromRotationMatrix(rotMatrix);
    }

const transformGrowth = Math.min(1, progressRef.current / 0.045);
const easeTransform = 1 - Math.pow(1 - transformGrowth, 3);
const baseScale = 0.08 + easeTransform * 0.92;
const spreadFactor = Math.min(1, t / 0.12);
groupRef.current.scale.set(
  baseScale * (0.55 + spreadFactor * 0.45),
  baseScale,
  baseScale * (0.55 + spreadFactor * 0.45)
);
    ribbonMesh.geometry.setDrawRange(0, Math.floor(t * 100) * 6);

    const posAttr = steamPoints.geometry.attributes.position;
    const arr = posAttr.array;
    for (let i = 0; i < velocities.length; i++) {
      const vel = velocities[i];
      arr[i * 3] += vel.vx * delta;
      arr[i * 3 + 1] += vel.vy * delta;
      arr[i * 3 + 2] += vel.vz * delta;

      if (arr[i * 3 + 1] > 16 || arr[i * 3 + 2] < -14) {
        arr[i * 3] = (Math.random() - 0.5) * 26;
        arr[i * 3 + 1] = Math.random() * 2;
        arr[i * 3 + 2] = (Math.random() - 0.5) * 6;
      }
    }
    posAttr.needsUpdate = true;

        if (cameraMode === 'follow' && !userDraggingRef.current) {
      const currentDist = Math.max(175, camera.position.length());
      const desiredCamPos = up.clone().multiplyScalar(currentDist);
      if (forward.lengthSq() > 0.0001) {
        desiredCamPos.addScaledVector(forward, (pathsMode || isSpeaking) ? -55 : -14);
      }
      desiredCamPos.normalize().multiplyScalar(currentDist);
      camera.position.lerp(desiredCamPos, Math.min(1, delta * 3.5));
    }


    if (controlsRef.current) {
      if (t < 1 && !isHalted && !isSpeaking && camera.position.length() < 250) {
        const stepPulse = Math.abs(Math.sin(t * 220));
        groupRef.current.position.addScaledVector(up, stepPulse * 0.35);

        const tremor = stepPulse * 0.35;
        controlsRef.current.target.set(
          (Math.random() - 0.5) * tremor,
          (Math.random() - 0.5) * tremor,
          (Math.random() - 0.5) * tremor
        );
      } else if (t >= 1 && !impactTriggered.current) {
        impactTriggered.current = true;
        soundEngine.playTargetImpact();
        gsap.to(controlsRef.current.target, {
          x: 1.6,
          y: -1.6,
          duration: 0.07,
          yoyo: true,
          repeat: 7,
          ease: 'power1.inOut',
          onComplete: () => {
            if (controlsRef.current) controlsRef.current.target.set(0, 0, 0);
          }
        });
      } else if (t >= 1 && impactTriggered.current) {
        controlsRef.current.target.lerp(new THREE.Vector3(0, 0, 0), delta * 8);
      }
      controlsRef.current.update();
    }

    if (shockwaveRef.current) {
      const pulse = (Date.now() % 1500) / 1500;
      const scale = 1 + pulse * (t >= 1 ? 6.5 : 2.5);
      shockwaveRef.current.scale.set(scale, 1, scale);
      shockwaveRef.current.material.opacity = (1 - pulse) * 0.85;
    }
  });

   const beaconPos = endVec.clone().normalize().multiplyScalar(GLOBE_RADIUS + 0.4);

  return (
    <group ref={waveRootRef}>
      <group position={beaconPos} quaternion={targetQuaternion}>
        <mesh>
          <sphereGeometry args={[1.3, 16, 16]} />
          <meshBasicMaterial color="#ff3b00" />
        </mesh>
        <mesh ref={shockwaveRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.6, 2.3, 32]} />
          <meshBasicMaterial color="#ff5500" transparent opacity={0.85} side={THREE.DoubleSide} />
        </mesh>
      </group>

       <group ref={groupRef}>
        <pointLight color="#ff5500" intensity={65} distance={50} position={[0, 7, 0]} />
        <PathsRealm active={pathsMode || isSpeaking} isSpeechDimension={isSpeaking} />
        <AllianceBarrage active={!isHalted && !isSpeaking} isLandTarget={isLandTarget} progressRef={progressRef}/>
        {scoutsActive && <ScoutSquad />}
        <AwakeningBolt active={isTransformed} />
        <FoundingTitan isMarching={!isHalted && !isSpeaking} />
        {phalanxOffsets.map((titan, idx) => (
          <ColossalTitan
            key={titan.id}
            position={[titan.x, 0, titan.z]}
            phase={idx * 0.55}
            isMarching={!isHalted && !isSpeaking}
            scale={0.9}
          />
        ))}
      </group>
    </group>
  );
}

