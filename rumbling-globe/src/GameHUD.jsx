import React, { useState, useEffect } from 'react';
import {
  Search,
  Crosshair,
  Eye,
  Sun,
  Moon,
  Clock,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Swords,
  SkipForward,
  Radio,
  Sparkles
} from 'lucide-react';

const PRESET_TARGETS = [
  { label: 'India', query: 'India' },
  { label: 'France', query: 'France' },
  { label: 'United States', query: 'United States' }
];

export default function GameHUD({
  onSearch,
  loading,
  status,
  cameraMode,
  setCameraMode,
  lightMode,
  setLightMode,
  pathsMode,
  setPathsMode,
  marchSpeed,
  setMarchSpeed,
  isHalted,
  setIsHalted,
  onDeployScouts,
  scoutsActive,
  stats,
  pathsBanner,
  isMuted,
  setIsMuted,
  isSpeaking,
  onSkipSpeech,
  hasAwakened,
  onReplayBroadcast,
  hoverCoords
}) {
  const [query, setQuery] = useState('');
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    if (hasAwakened) {
      setShowHint(false);
      return;
    }
    const timer = setTimeout(() => setShowHint(false), 6000);
    return () => clearTimeout(timer);
  }, [hasAwakened]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setShowHint(false);
    onSearch(query);
  };

  const handlePresetClick = (presetQuery) => {
    setQuery(presetQuery);
    setShowHint(false);
    onSearch(presetQuery);
  };

  const surface = {
    background: 'rgba(9, 10, 14, 0.78)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(255, 255, 255, 0.09)',
    boxShadow: '0 12px 32px rgba(0, 0, 0, 0.65)'
  };

  const segmentBtn = (active, accentBorder = 'rgba(232, 93, 42, 0.45)', accentBg = 'rgba(232, 93, 42, 0.16)') => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '6px 10px',
    borderRadius: '5px',
    border: active ? `1px solid ${accentBorder}` : '1px solid transparent',
    background: active ? accentBg : 'transparent',
    color: active ? '#f8fafc' : '#71717a',
    fontSize: '11.5px',
    fontWeight: active ? '600' : '500',
    letterSpacing: '0.02em',
    cursor: 'pointer',
    transition: 'all 0.18s ease',
    whiteSpace: 'nowrap'
  });

  const microLabel = {
    fontSize: '10px',
    fontWeight: '600',
    letterSpacing: '0.14em',
    textTransform: 'uppercase',
    color: '#71717a'
  };

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 10, fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif' }}>
      {/* SLIM TOP COMMAND BAR */}
      <div style={{
        position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '7px',
        width: '96%', maxWidth: '900px'
      }}>
        {/* Search + Preset Scenarios */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '8px', pointerEvents: 'auto' }}>
          <form onSubmit={handleSubmit} style={{
            ...surface,
            display: 'flex', alignItems: 'center', padding: '4px 4px 4px 12px',
            borderRadius: '9px', width: '360px'
          }}>
            <Search size={14} color="#71717a" style={{ flexShrink: 0 }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search target country or click globe..."
              style={{
                flex: 1, padding: '7px 10px', border: 'none',
                background: 'transparent', color: '#f4f4f5', fontSize: '12.5px', outline: 'none'
              }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '7px 16px', borderRadius: '6px',
                border: '1px solid rgba(255, 130, 80, 0.35)',
                background: '#c2410c',
                color: '#fff', fontWeight: '600', fontSize: '11px', letterSpacing: '0.1em',
                textTransform: 'uppercase', cursor: 'pointer'
              }}
            >
              {loading ? 'Locking' : 'Rumble'}
            </button>
          </form>

          {/* Quick-Launch Preset Chips */}
          <div style={{ ...surface, display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 6px', borderRadius: '9px' }}>
            <span style={{ fontSize: '10px', color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0 4px' }}>
              Presets:
            </span>
            {PRESET_TARGETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => handlePresetClick(p.query)}
                style={{
                  padding: '5px 9px', borderRadius: '5px',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.04)',
                  color: '#d4d4d8', fontSize: '11px', cursor: 'pointer'
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Compact Single-Row Mode Controls */}
        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', pointerEvents: 'auto' }}>
          <div style={{ ...surface, display: 'flex', gap: '2px', padding: '3px', borderRadius: '8px' }}>
            <button type="button" onClick={() => setCameraMode('follow')} style={segmentBtn(cameraMode === 'follow')}>
              <Crosshair size={12} /> Follow Titans
            </button>
            <button type="button" onClick={() => setCameraMode('target')} style={segmentBtn(cameraMode === 'target')}>
              <Eye size={12} /> Target View
            </button>
          </div>

          <div style={{ ...surface, display: 'flex', gap: '2px', padding: '3px', borderRadius: '8px' }}>
            <button type="button" onClick={() => setLightMode('auto')} style={segmentBtn(lightMode === 'auto')}>
              <Clock size={12} /> Live
            </button>
            <button type="button" onClick={() => setLightMode('day')} style={segmentBtn(lightMode === 'day')}>
              <Sun size={12} /> Day
            </button>
            <button type="button" onClick={() => setLightMode('night')} style={segmentBtn(lightMode === 'night')}>
              <Moon size={12} /> Night
            </button>
          </div>

          <div style={{ ...surface, display: 'flex', gap: '2px', padding: '3px', borderRadius: '8px' }}>
            <button
              type="button"
              onClick={() => setPathsMode(!pathsMode)}
              style={segmentBtn(pathsMode, 'rgba(250, 204, 21, 0.5)', 'rgba(250, 204, 21, 0.16)')}
            >
              <Sparkles size={12} /> Paths
            </button>
            <button type="button" onClick={() => setIsMuted(!isMuted)} style={segmentBtn(!isMuted)}>
              {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
              {isMuted ? 'Muted' : 'Audio'}
            </button>
            {hasAwakened && !isSpeaking && (
              <button type="button" onClick={onReplayBroadcast} style={segmentBtn(false)} title="Replay Paths Broadcast">
                <Radio size={12} /> Broadcast
              </button>
            )}
          </div>
        </div>

        {/* Auto-Fading Subtle Onboarding Hint */}
        <div style={{
          opacity: showHint ? 1 : 0,
          transition: 'opacity 0.8s ease',
          color: '#a1a1aa',
          fontSize: '11.5px',
          letterSpacing: '0.02em',
          background: 'rgba(9, 10, 14, 0.65)',
          padding: '4px 12px',
          borderRadius: '999px',
          border: '1px solid rgba(255,255,255,0.06)'
        }}>
          Search a country or click anywhere on the globe to set a target
        </div>
      </div>
      {/* BOTTOM LEFT: RUMBLING TELEMETRY + LIVE CURSOR COORDINATES */}
      <div style={{
        ...surface,
        position: 'absolute', bottom: 28, left: 24, pointerEvents: 'auto',
        borderRadius: '12px', padding: '16px 20px', color: '#e4e4e7', width: '275px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={microLabel}>Rumbling Telemetry</span>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            fontSize: '10px', fontFamily: 'monospace', fontWeight: '600',
            color: isHalted ? '#eab308' : hasAwakened ? '#ef4444' : '#71717a',
            letterSpacing: '0.08em'
          }}>
            <span style={{
              width: '6px', height: '6px', borderRadius: '50%',
              background: isHalted ? '#eab308' : isSpeaking ? '#f59e0b' : hasAwakened ? '#ef4444' : '#52525b'
            }} />
            {isHalted ? 'HALTED' : isSpeaking ? 'AWAKENING' : hasAwakened ? 'ACTIVE' : 'DORMANT'}
          </span>
        </div>

        <div style={{
          fontSize: '12px', color: '#fdba74', lineHeight: '1.4',
          paddingBottom: '10px', marginBottom: '10px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.07)'
        }}>
          {status}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px', fontSize: '12px' }}>
          <span style={{ color: '#a1a1aa' }}>Cursor Vector</span>
          <span style={{ fontFamily: 'monospace', fontVariantNumeric: 'tabular-nums', color: '#d4d4d8' }}>
            {hoverCoords ? `${hoverCoords.lat.toFixed(1)}°, ${hoverCoords.lng.toFixed(1)}°` : '— , —'}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px', fontSize: '12px' }}>
          <span style={{ color: '#a1a1aa' }}>Wall Titans</span>
          <span style={{ fontFamily: 'monospace', fontVariantNumeric: 'tabular-nums', fontWeight: '600', color: '#f4f4f5' }}>
            33 ACTIVE
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '12px' }}>
          <span style={{ color: '#a1a1aa' }}>Ground Trampled</span>
          <span style={{ fontFamily: 'monospace', fontVariantNumeric: 'tabular-nums', fontWeight: '600', color: '#f4f4f5' }}>
            {Math.round(stats.distanceKm).toLocaleString()} km
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '11.5px' }}>
          <span style={{ color: '#71717a' }}>Destruction Progress</span>
          <span style={{ fontFamily: 'monospace', fontVariantNumeric: 'tabular-nums', color: '#d4d4d8' }}>
            {stats.flattenedPct.toFixed(1)}%
          </span>
        </div>

        <div style={{ width: '100%', height: '3px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '2px', overflow: 'hidden' }}>
          <div style={{
            width: `${stats.flattenedPct}%`,
            height: '100%',
            background: '#e85d2a',
            transition: 'width 0.15s linear'
          }} />
        </div>
      </div>

      {/* BOTTOM RIGHT: TACTICAL COMMAND */}
      <div style={{
        ...surface,
        position: 'absolute', bottom: 28, right: 24, pointerEvents: 'auto',
        borderRadius: '12px', padding: '16px 20px', color: '#f4f4f5',
        display: 'flex', flexDirection: 'column', gap: '12px', width: '260px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={microLabel}>
            March Pace <span style={{ color: '#f4f4f5', fontFamily: 'monospace', marginLeft: '4px' }}>{marchSpeed.toFixed(1)}x</span>
          </span>
          <button
            type="button"
            onClick={() => setIsHalted(!isHalted)}
            title="Shortcut: Spacebar"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              padding: '5px 10px', borderRadius: '6px',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              background: isHalted ? 'rgba(232, 93, 42, 0.2)' : 'rgba(255, 255, 255, 0.05)',
              color: '#f4f4f5', fontWeight: '600', cursor: 'pointer', fontSize: '11px', letterSpacing: '0.06em'
            }}
          >
            {isHalted ? <Play size={11} /> : <Pause size={11} />}
            {isHalted ? 'RESUME' : 'HALT'}
          </button>
        </div>

        <input
          type="range"
          min="0.5"
          max="4"
          step="0.5"
          value={marchSpeed}
          onChange={(e) => setMarchSpeed(parseFloat(e.target.value))}
          style={{ accentColor: '#e85d2a', cursor: 'pointer', width: '100%', margin: 0 }}
        />

        <button
          type="button"
          onClick={onDeployScouts}
          disabled={scoutsActive}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            padding: '9px 14px', borderRadius: '8px',
            border: scoutsActive ? '1px solid rgba(232, 93, 42, 0.4)' : '1px solid rgba(255, 255, 255, 0.14)',
            background: scoutsActive ? 'rgba(232, 93, 42, 0.16)' : 'rgba(255, 255, 255, 0.05)',
            color: scoutsActive ? '#fdba74' : '#e4e4e7',
            fontWeight: '500', fontSize: '12px', letterSpacing: '0.02em',
            cursor: scoutsActive ? 'default' : 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          <Swords size={14} />
          {scoutsActive ? 'Scout Regiment Engaging Nape' : 'Deploy Scout Regiment'}
        </button>
      </div>

      {/* CINEMATIC PATHS SUBTITLE OVERLAY */}
      {pathsBanner && (
        <div style={{
          position: 'absolute', bottom: 165, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(5, 5, 8, 0.86)',
          backdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.15)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.15)',
          padding: '12px 28px', color: '#f4f4f5',
          fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic',
          fontSize: '14.5px', lineHeight: '1.5', letterSpacing: '0.02em',
          textAlign: 'center', maxWidth: '600px', pointerEvents: 'none',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.85)'
        }}>
          "{pathsBanner}"
          {isSpeaking && (
            <div style={{ marginTop: '10px', pointerEvents: 'auto' }}>
              <button
                type="button"
                onClick={onSkipSpeech}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px',
                  padding: '5px 14px', borderRadius: '6px',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  background: 'rgba(255, 255, 255, 0.08)', color: '#e4e4e7',
                  fontFamily: 'Inter, system-ui, sans-serif', fontStyle: 'normal',
                  fontSize: '11px', fontWeight: '600', letterSpacing: '0.06em',
                  textTransform: 'uppercase', cursor: 'pointer'
                }}
              >
                Skip Broadcast <SkipForward size={12} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* UNDERSTATED PORTFOLIO SIGNATURE FOOTER */}
      <div style={{
        position: 'absolute',
        bottom: 8,
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: '10.5px',
        fontFamily: 'monospace',
        letterSpacing: '0.08em',
        color: '#52525b',
        whiteSpace: 'nowrap'
      }}>
        BUILT WITH REACT THREE FIBER • THREE.JS • GSAP
      </div>
    </div>
  );
}
