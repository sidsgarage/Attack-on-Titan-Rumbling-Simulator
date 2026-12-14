import React, { useState, useEffect } from 'react';
import { Radio, ChevronDown, ChevronUp, Crosshair, Globe } from 'lucide-react';
import PathsTreeBackdrop from './PathsTreeBackdrop';

const TARGET_TEXT = 'SECTOR 01: PARADIS ISLAND // WALLS MARIA • ROSE • SINA';
const SCRAMBLE_CHARS = '0123456789ABCDEF°NSEW//•';

export default function TitleOverlay({ visible, onInitiate }) {
  const [showIntel, setShowIntel] = useState(false);
  const [utcTime, setUtcTime] = useState('');
  const [mounted, setMounted] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [vectorText, setVectorText] = useState('');

  useEffect(() => {
    if (!visible) {
      setMounted(false);
      setExiting(false);
      return;
    }
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const updateClock = () => {
      const now = new Date();
      setUtcTime(now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let frame = 0;
    const totalFrames = 22;
    const interval = setInterval(() => {
      frame += 1;
      const progress = frame / totalFrames;
      const lockedCount = Math.floor(progress * TARGET_TEXT.length);

      const nextText = TARGET_TEXT.split('')
        .map((char, idx) => {
          if (char === ' ') return ' ';
          if (idx < lockedCount) return char;
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        })
        .join('');

      setVectorText(nextText);

      if (frame >= totalFrames) {
        setVectorText(TARGET_TEXT);
        clearInterval(interval);
      }
    }, 35);

    return () => clearInterval(interval);
  }, [visible]);

  const handleLaunch = () => {
    if (exiting) return;
    setExiting(true);
    setTimeout(() => {
      onInitiate();
    }, 450);
  };

  if (!visible) return null;

  const bracketOffset = mounted && !exiting ? '-1px' : '-14px';
  const bracketOpacity = mounted && !exiting ? 1 : 0;

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 50,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#020306',
      color: '#f4f4f5',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
      padding: '24px',
      userSelect: 'none',
      opacity: exiting ? 0 : 1,
      transform: exiting ? 'scale(1.03)' : 'scale(1)',
      transition: 'opacity 0.45s ease, transform 0.45s ease',
      overflow: 'hidden'
    }}>
      <style>{`
        @keyframes coordinatePulse {
          0%, 100% { opacity: 0.14; transform: translate(-50%, -50%) scaleY(0.96); }
          50% { opacity: 0.32; transform: translate(-50%, -50%) scaleY(1.04); }
        }
      `}

      </style>
      <PathsTreeBackdrop />

      <div style={{
        position: 'absolute',
        zIndex: 2,
        top: 24,
        left: 28,
        right: 28,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '10.5px',
        fontFamily: 'monospace',
        letterSpacing: '0.12em',
        color: '#71717a',
        borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
        paddingBottom: '12px',
        transform: mounted && !exiting ? 'translateY(0)' : 'translateY(-12px)',
        opacity: mounted && !exiting ? 1 : 0,
        transition: 'all 0.55s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: '#ef4444',
            boxShadow: '0 0 8px #ef4444'
          }} />
          GLOBAL SEISMIC &amp; TRAJECTORY MONITOR // SYS-09
        </span>
        <span>{utcTime || 'SYNCING TELEMETRY...'}</span>
      </div>
      <div style={{
        position: 'relative',
        zIndex: 2,
        maxWidth: '650px',
        width: '100%',
        padding: '40px 36px',
        background: 'rgba(8, 10, 15, 0.76)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 24px 64px rgba(0, 0, 0, 0.85)',
        textAlign: 'center',
        opacity: mounted && !exiting ? 1 : 0,
        transform: mounted && !exiting ? 'translateY(0)' : 'translateY(10px)',
        transition: 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        <div style={{ position: 'absolute', top: bracketOffset, left: bracketOffset, width: '14px', height: '14px', borderTop: '2px solid #e85d2a', borderLeft: '2px solid #e85d2a', opacity: bracketOpacity, transition: 'all 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }} />
        <div style={{ position: 'absolute', top: bracketOffset, right: bracketOffset, width: '14px', height: '14px', borderTop: '2px solid #e85d2a', borderRight: '2px solid #e85d2a', opacity: bracketOpacity, transition: 'all 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }} />
        <div style={{ position: 'absolute', bottom: bracketOffset, left: bracketOffset, width: '14px', height: '14px', borderBottom: '2px solid #e85d2a', borderLeft: '2px solid #e85d2a', opacity: bracketOpacity, transition: 'all 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }} />
        <div style={{ position: 'absolute', bottom: bracketOffset, right: bracketOffset, width: '14px', height: '14px', borderBottom: '2px solid #e85d2a', borderRight: '2px solid #e85d2a', opacity: bracketOpacity, transition: 'all 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }} />

        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '10.5px',
          fontFamily: 'monospace',
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: '#fdba74',
          marginBottom: '16px',
          minHeight: '16px'
        }}>
          <Globe size={12} color="#e85d2a" style={{ flexShrink: 0 }} />
          <span>{vectorText}</span>
        </div>

        <h1 style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontSize: 'clamp(2.3rem, 5.5vw, 4rem)',
          fontWeight: '400',
          letterSpacing: '0.24em',
          textTransform: 'uppercase',
          margin: '0 0 14px 0',
          color: '#fafafa',
          lineHeight: '1.1'
        }}>
          The Rumbling
        </h1>

        <div style={{
          width: '48px',
          height: '1px',
          background: '#e85d2a',
          margin: '0 auto 18px auto'
        }} />

        <p style={{
          maxWidth: '495px',
          fontSize: '13.5px',
          lineHeight: '1.65',
          color: '#a1a1aa',
          margin: '0 auto 30px auto',
          fontWeight: '400'
        }}>
          Planetary geodesic simulation and real-time vector projection. Designate any sovereign territory or maritime coordinate to unseal the Walls and initiate the march.
          Go ahead.  Pick a country, deploy your scouts, fire your cannons. Play hero for as long as it takes you to realize the Walls were never meant to keep you safe.

        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={handleLaunch}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '13px 26px',
              borderRadius: '3px',
              border: '1px solid #e85d2a',
              background: 'rgba(232, 93, 42, 0.14)',
              color: '#ffffff',
              fontSize: '11.5px',
              fontFamily: 'monospace',
              fontWeight: '600',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#e85d2a';
              e.currentTarget.style.color = '#090a0f';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(232, 93, 42, 0.14)';
              e.currentTarget.style.color = '#ffffff';
            }}
          >
            <Crosshair size={14} /> Establish Command Link
          </button>

          <button
            type="button"
            onClick={() => setShowIntel(!showIntel)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '13px 18px',
              borderRadius: '3px',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              background: 'transparent',
              color: '#a1a1aa',
              fontSize: '11.5px',
              fontFamily: 'monospace',
              fontWeight: '500',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.35)';
              e.currentTarget.style.color = '#f4f4f5';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.14)';
              e.currentTarget.style.color = '#a1a1aa';
            }}
          >
            <Radio size={13} /> Briefing {showIntel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        {showIntel && (
          <div style={{
            marginTop: '24px',
            paddingTop: '18px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            textAlign: 'left',
            fontSize: '12px',
            lineHeight: '1.65',
            color: '#a1a1aa',
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '8px'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '6px 10px',
              marginBottom: '4px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              fontFamily: 'monospace',
              fontSize: '10.5px',
              letterSpacing: '0.08em'
            }}>
              <span style={{ color: '#e4e4e7' }}>WALLS MARIA • ROSE • SINA</span>
              <span style={{ color: '#4ade80' }}>HARDENING: 100% SEALED</span>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <span style={{ color: '#e85d2a', fontFamily: 'monospace' }}>[01]</span>
              <span><strong style={{ color: '#e4e4e7' }}>Origin Sector:</strong> Founding Titan and 33-unit Wall phalanx anchored at Paradis / Japan awaiting coordinate lock.</span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <span style={{ color: '#e85d2a', fontFamily: 'monospace' }}>[02]</span>
              <span><strong style={{ color: '#e4e4e7' }}>Dynamic Rerouting:</strong> Designate any landmass or ocean coordinate mid-transit to pivot the phalanx in real time.</span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <span style={{ color: '#e85d2a', fontFamily: 'monospace' }}>[03]</span>
              <span><strong style={{ color: '#e4e4e7' }}>Tactical Engagement:</strong> Deploy the Survey Corps Levi Squad to slow the march or enter the Coordinate Paths dimension.</span>
            </div>
          </div>
        )}
      </div>

      <div style={{
        position: 'absolute',
        zIndex: 2,
        bottom: 20,
        fontSize: '10px',
        fontFamily: 'monospace',
        letterSpacing: '0.16em',
        color: '#52525b',
        textTransform: 'uppercase',
        transform: mounted && !exiting ? 'translateY(0)' : 'translateY(12px)',
        opacity: mounted && !exiting ? 1 : 0,
        transition: 'all 0.55s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        UNCLASSIFIED // GEOSPATIAL SIMULATION ENGINE • WGS-84 PROJECTION
      </div>
    </div>
  );
}
