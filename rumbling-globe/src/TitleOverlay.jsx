import React, { useState } from 'react';
import { ShieldAlert, ChevronDown, ChevronUp, Compass } from 'lucide-react';

export default function TitleOverlay({ visible, onInitiate }) {
  const [showIntel, setShowIntel] = useState(false);

  if (!visible) return null;

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 50,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at center, rgba(6, 7, 11, 0.58) 0%, rgba(3, 4, 8, 0.92) 100%)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      color: '#f4f4f5',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
      padding: '24px',
      textAlign: 'center'
    }}>
      {/* Top Classification Tag */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '5px 14px',
        borderRadius: '999px',
        border: '1px solid rgba(232, 93, 42, 0.35)',
        background: 'rgba(232, 93, 42, 0.12)',
        color: '#fdba74',
        fontSize: '10.5px',
        fontFamily: 'monospace',
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
        marginBottom: '20px'
      }}>
        <ShieldAlert size={13} /> Paradis Origin // Global Seismic Simulation
      </div>

      {/* Main Editorial Title */}
      <h1 style={{
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: 'clamp(2.4rem, 6vw, 4.4rem)',
        fontWeight: '400',
        letterSpacing: '0.22em',
        textTransform: 'uppercase',
        margin: '0 0 12px 0',
        color: '#ffffff',
        textShadow: '0 8px 32px rgba(0, 0, 0, 0.85)'
      }}>
        The Rumbling
      </h1>

      <p style={{
        maxWidth: '520px',
        fontSize: '14px',
        lineHeight: '1.6',
        color: '#a1a1aa',
        margin: '0 0 28px 0'
      }}>
        Interactive 3D trajectory and planetary simulation. Designate any territory on Earth to awaken the Founding Titan and command the Wall Titans across the globe.
      </p>

      {/* Primary Action Buttons */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
        <button
          type="button"
          onClick={onInitiate}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            padding: '13px 28px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 140, 90, 0.5)',
            background: 'linear-gradient(135deg, #d9461a, #9a1c08)',
            color: '#fff',
            fontSize: '12.5px',
            fontWeight: '700',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            boxShadow: '0 8px 28px rgba(217, 70, 26, 0.4)'
          }}
        >
          <Compass size={16} /> Initiate Simulation
        </button>

        <button
          type="button"
          onClick={() => setShowIntel(!showIntel)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '13px 20px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            background: 'rgba(255, 255, 255, 0.05)',
            color: '#d4d4d8',
            fontSize: '12px',
            fontWeight: '600',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            cursor: 'pointer'
          }}
        >
          Mission Intel {showIntel ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>

      {/* Collapsible Intel Briefing */}
      {showIntel && (
        <div style={{
          marginTop: '20px',
          maxWidth: '540px',
          background: 'rgba(12, 13, 18, 0.88)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '10px',
          padding: '16px 20px',
          textAlign: 'left',
          fontSize: '12.5px',
          lineHeight: '1.6',
          color: '#d4d4d8'
        }}>
          <div style={{ color: '#fdba74', fontWeight: '600', marginBottom: '6px', fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Operational Briefing
          </div>
          <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <li><strong>Origin Point:</strong> The Wall formation stands dormant in Japan until a target vector is designated.</li>
            <li><strong>Live Redirection:</strong> Click any country or ocean mid-march to pivot the entire phalanx in real time.</li>
            <li><strong>Paths Vision & Counter-Attacks:</strong> Toggle the Coordinate dimension or observe Global Alliance coastal artillery barrages.</li>
          </ul>
        </div>
      )}
    </div>
  );
}
