import React, { useState, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import GlobeScene from './GlobeScene';
import GameHUD from './GameHUD';
import TitleOverlay from './TitleOverlay';
import { soundEngine } from './soundEngine';

export default function App() {
  const [showTitle, setShowTitle] = useState(true);
  const [targetCoords, setTargetCoords] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hasAwakened, setHasAwakened] = useState(false);
  const [isTransformed, setIsTransformed] = useState(false);
  const [status, setStatus] = useState('Wall formation dormant in Japan. Select a target country to initiate.');
  const [loading, setLoading] = useState(false);

  const [cameraMode, setCameraMode] = useState('follow');
  const [lightMode, setLightMode] = useState('auto');
  const [pathsMode, setPathsMode] = useState(false);
  const [hoverCoords, setHoverCoords] = useState(null);
  const [isLandTarget, setIsLandTarget] = useState(true);
  
  const [marchSpeed, setMarchSpeed] = useState(1);
  const [isHalted, setIsHalted] = useState(false);
  const [scoutsActive, setScoutsActive] = useState(false);
  const [stats, setStats] = useState({ distanceKm: 0, flattenedPct: 0 });
  const [pathsBanner, setPathsBanner] = useState('');
  const [isMuted, setIsMuted] = useState(false);

  const hasAwakenedRef = useRef(false);
  const speechTimersRef = useRef([]);

  useEffect(() => {
    soundEngine.setMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    if (!targetCoords || isSpeaking) return;
    soundEngine.setFootstepsPaused(isHalted);
  }, [isHalted, targetCoords, isSpeaking]);

  useEffect(() => {
    soundEngine.setFootstepsRate(marchSpeed * (scoutsActive ? 0.65 : 1));
  }, [marchSpeed, scoutsActive]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' && document.activeElement?.tagName !== 'INPUT' && !showTitle) {
        e.preventDefault();
        if (targetCoords && !isSpeaking) {
          setIsHalted((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [targetCoords, isSpeaking, showTitle]);

  const handleInitiateSimulation = () => {
    soundEngine.initWebAudio();
    setShowTitle(false);
  };

  const clearSpeechTimers = () => {
    speechTimersRef.current.forEach((id) => clearTimeout(id));
    speechTimersRef.current = [];
  };

  const runSpeechBroadcast = (placeName, resumeMarchAfter = true) => {
    clearSpeechTimers();
    setIsSpeaking(true);
    setStatus('Paths Broadcast Active — Founding Titan addressing Subjects of Ymir');

    const lines = [
      { time: 0, text: 'Hear me, Subjects of Ymir...' },
      { time: 5000, text: 'My name is Eren Yeager. I am addressing my fellow Subjects of Ymir, speaking to you directly through the power of the Founder.' },
      { time: 12000, text: 'All the Walls on the island of Paradis have crumbled to the ground, and the legions of Titans buried within have begun their march.' },
      {time:  28000, text: 'My only goal is to protect the lives of the people of Paradis, the island where I was born. Right now, the nations of the world are united in their desire to exterminate my people. They wont be satisfied until every last subject of Ymir is dead. I wont let them have their way.'   },
      { time: 47000, text: `The Wall Titans shall trample all earth beyond this island until ${placeName} is flattened.` }
    ];

    lines.forEach((item) => {
      const t = setTimeout(() => setPathsBanner(item.text), item.time);
      speechTimersRef.current.push(t);
    });

      const transformTimer = setTimeout(() => {
      setIsTransformed(true);
      }, 57800);


    speechTimersRef.current.push(transformTimer);
    soundEngine.playErenSpeech(() => {
      clearSpeechTimers();
      setIsSpeaking(false);
      setIsTransformed(true);
      setPathsBanner('');
      setStatus(`The Rumbling is headed towards ${placeName}`);
      if (resumeMarchAfter) {
        soundEngine.startFootstepsLoop(marchSpeed);
      }
    });
  };

  const engageTarget = (coords, placeName) => {
    setIsHalted(false);
    setTargetCoords(coords);

    if (!hasAwakenedRef.current) {
      hasAwakenedRef.current = true;
      setHasAwakened(true);
      runSpeechBroadcast(placeName, true);
    } else {
      setStatus(`Trajectory shifted — The Rumbling is headed towards ${placeName}`);
      soundEngine.startFootstepsLoop(marchSpeed);
    }
  };

  const handleReplayBroadcast = () => {
    if (isSpeaking) return;
    const label = targetCoords?.name || 'the lands beyond the sea';
    runSpeechBroadcast(label, true);
  };

  const handleSkipSpeech = () => {
    soundEngine.skipSpeech();
  };

  const triggerSingleQuote = (text) => {
    clearSpeechTimers();
    setPathsBanner(text);
    const t = setTimeout(() => setPathsBanner(''), 4500);
    speechTimersRef.current.push(t);
  };

  const handleSearch = async (searchQuery) => {
    const clean = searchQuery.trim().toLowerCase();

    if (clean === 'paradis' || clean === 'japan') {
      setStatus('Origin sector protected. Designate an external country.');
      triggerSingleQuote('We cannot trample our own Walls... designate another country.');
      return;
    }

    setLoading(true);
    setStatus(`Acquiring coordinates for ${searchQuery}...`);

    try {
      const baseUrl = ['https:/', 'nominatim.openstreetmap.org', 'search'].join('/');
      const params = new URLSearchParams({ q: searchQuery, format: 'json', limit: '1' });
      const res = await fetch(`${baseUrl}?${params.toString()}`, {
        headers: { 'Accept-Language': 'en' }
      });
      const data = await res.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        const placeName = data[0].display_name.split(',')[0];

        if (placeName.toLowerCase() === 'japan') {
          setStatus('Origin sector protected. Designate an external country.');
          return;
        }

        setIsLandTarget(true);
        engageTarget({ lat, lng, name: placeName }, placeName);
      } else {
        setStatus('Coordinates unresolved. Try another country.');
      }
    } catch {
      setStatus('Network error resolving coordinates.');
    } finally {
      setLoading(false);
    }
  };

  const handleMapClick = async (coords) => {
    engageTarget(coords, 'the lands beyond the sea');

    try {
      const revUrl = ['https:/', 'nominatim.openstreetmap.org', 'reverse'].join('/');
      const params = new URLSearchParams({
        lat: coords.lat.toString(),
        lon: coords.lng.toString(),
        format: 'json'
      });
      const res = await fetch(`${revUrl}?${params.toString()}`, {
        headers: { 'Accept-Language': 'en' }
      });
      const data = await res.json();

      if (data && data.error) {
        setIsLandTarget(!data.error);
        setStatus('Open Ocean Sector — Superheated sea steam plume active');
      } else if (data && data.address && data.address.country) {
        const country = data.address.country;
        setTargetCoords({ ...coords, name: country });
        if (!isSpeaking) {
          setStatus(`The Rumbling is headed towards ${country}`);
        }
      }
    } catch {
      // Keep default status if offline
    }
  };

  const handleDeployScouts = () => {
    if (scoutsActive) return;
    setScoutsActive(true);
    setStatus('Scout Regiment engaging Founding Titan nape — Velocity reduced');
    triggerSingleQuote('Give up on your dreams and die... Levi Squad engaging.');
    setTimeout(() => {
      setScoutsActive(false);
      setStatus('Scout Regiment disengaged to replenish ODM gas — Full velocity resumed');
    }, 4500);
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: '#030408',
      position: 'relative',
      overflow: 'hidden',
      cursor: hoverCoords ? 'crosshair' : 'grab'
    }}>
      <TitleOverlay visible={showTitle} onInitiate={handleInitiateSimulation} />

      {!showTitle && (
        <GameHUD
          onSearch={handleSearch}
          loading={loading}
          status={status}
          cameraMode={cameraMode}
          setCameraMode={setCameraMode}
          lightMode={lightMode}
          setLightMode={setLightMode}
          pathsMode={pathsMode}
          setPathsMode={setPathsMode}
          marchSpeed={marchSpeed}
          setMarchSpeed={setMarchSpeed}
          isHalted={isHalted}
          setIsHalted={setIsHalted}
          onDeployScouts={handleDeployScouts}
          scoutsActive={scoutsActive}
          stats={stats}
          pathsBanner={pathsBanner}
          isMuted={isMuted}
          setIsMuted={setIsMuted}
          isSpeaking={isSpeaking}
          onSkipSpeech={handleSkipSpeech}
          hasAwakened={hasAwakened}
          onReplayBroadcast={handleReplayBroadcast}
          hoverCoords={hoverCoords}
        />
      )}

      <Canvas
        camera={{ fov: 45, near: 0.1, far: 2000 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.2 }}
        onCreated={({ camera }) => camera.position.set(0, 0, 240)}
      >
        <Stars radius={320} depth={60} count={5500} factor={4} />
        <GlobeScene
          targetCoords={targetCoords}
          isLandTarget={isLandTarget}
          isSpeaking={isSpeaking}
          isTransformed={isTransformed}
          cameraMode={cameraMode}
          lightMode={lightMode}
          pathsMode={pathsMode}
          marchSpeed={marchSpeed}
          isHalted={isHalted}
          scoutsActive={scoutsActive}
          onStatsUpdate={setStats}
          onHoverCoords={setHoverCoords}
          onMapClick={handleMapClick}
        />
      </Canvas>
    </div>
  );
}
