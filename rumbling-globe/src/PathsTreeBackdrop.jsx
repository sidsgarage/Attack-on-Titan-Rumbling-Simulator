import React from 'react';

export default function PathsTreeBackdrop() {
  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(ellipse at 50% 62%, #091326 0%, #03060d 55%, #010205 100%)',
      zIndex: 0
    }}>
      <style>{`
        @keyframes animePathsPulse {
          0%, 100% { opacity: 0.72; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.018); }
        }
        @keyframes pathsSurge {
          0% { stroke-dashoffset: 1400; }
          100% { stroke-dashoffset: 0; }
        }
        @keyframes sandMoteFloat {
          0%, 100% { opacity: 0.3; transform: translateY(0px); }
          50% { opacity: 0.9; transform: translateY(-12px); }
        }
      `}</style>

      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="xMidYMid slice"
        style={{
          width: '100%',
          height: '100%',
          maxWidth: '1500px',
          animation: 'animePathsPulse 5s ease-in-out infinite'
        }}
      >
        <defs>
          {/* Intense Anime Coordinate Trunk Gradient: White-Gold Core -> Astral Cyan Canopy */}
          <linearGradient id="animeTrunkGrad" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.4" />
            <stop offset="18%" stopColor="#fde047" stopOpacity="1" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="76%" stopColor="#7dd3fc" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.1" />
          </linearGradient>

          {/* Heavy Multi-Stage Anime Bloom Filter */}
          <filter id="heavyPathsGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" result="coreBlur" />
            <feGaussianBlur stdDeviation="10" result="midGlow" />
            <feGaussianBlur stdDeviation="26" result="outerAura" />
            <feMerge>
              <feMergeNode in="outerAura" />
              <feMergeNode in="midGlow" />
              <feMergeNode in="coreBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Horizon Sands Glow */}
          <radialGradient id="pathsSandsHorizon" cx="50%" cy="84%" r="55%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.28" />
            <stop offset="35%" stopColor="#38bdf8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#010205" stopOpacity="0" />
          </radialGradient>

          {/* Core Nexus Flare */}
          <radialGradient id="animeNexusCore" cx="50%" cy="54%" r="34%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
            <stop offset="30%" stopColor="#fde047" stopOpacity="0.24" />
            <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#010205" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Paths Desert Horizon & Central Aura */}
        <ellipse cx="500" cy="860" rx="580" ry="180" fill="url(#pathsSandsHorizon)" />
        <circle cx="500" cy="540" r="390" fill="url(#animeNexusCore)" />
        {/* Thick Intertwined Coordinate Trunk & Boughs */}
        <g fill="none" stroke="url(#animeTrunkGrad)" strokeLinecap="round" strokeLinejoin="round" filter="url(#heavyPathsGlow)">
          {/* Thick Central Pillar (Twisted Strands like the Anime Coordinate) */}
          <path d="M 500 940 C 484 790, 522 655, 500 520 C 482 405, 514 300, 500 120" strokeWidth="14" />
          <path d="M 510 925 C 528 775, 478 645, 505 515 C 522 410, 488 310, 496 165" strokeWidth="8.5" opacity="0.9" />
          <path d="M 488 920 C 470 770, 518 640, 493 510 C 476 405, 508 305, 504 175" strokeWidth="7.5" opacity="0.85" />

          {/* Thick Spreading Roots into the Sands */}
          <path d="M 496 775 C 435 820, 355 860, 240 915" strokeWidth="8" opacity="0.85" />
          <path d="M 504 775 C 565 820, 645 860, 760 915" strokeWidth="8" opacity="0.85" />
          <path d="M 492 815 C 445 865, 395 905, 345 960" strokeWidth="5.5" opacity="0.7" />
          <path d="M 508 815 C 555 865, 605 905, 655 960" strokeWidth="5.5" opacity="0.7" />
          <path d="M 500 845 C 480 895, 465 930, 450 980" strokeWidth="4.5" opacity="0.65" />
          <path d="M 500 845 C 520 895, 535 930, 550 980" strokeWidth="4.5" opacity="0.65" />

          {/* Sweeping Left Main Boughs */}
          <path d="M 498 545 C 415 470, 305 415, 165 335" strokeWidth="10.5" />
          <path d="M 380 452 C 325 385, 275 305, 225 215" strokeWidth="6.5" />
          <path d="M 295 405 C 225 390, 160 400, 85 420" strokeWidth="5.5" opacity="0.9" />
          <path d="M 315 348 C 295 280, 300 220, 318 155" strokeWidth="4.5" opacity="0.85" />
          <path d="M 245 375 C 190 325, 145 285, 95 250" strokeWidth="4.2" opacity="0.8" />
          <path d="M 185 398 C 145 425, 110 450, 75 480" strokeWidth="3.2" opacity="0.7" />

          {/* Sweeping Right Main Boughs */}
          <path d="M 502 545 C 585 470, 695 415, 835 335" strokeWidth="10.5" />
          <path d="M 620 452 C 675 385, 725 305, 775 215" strokeWidth="6.5" />
          <path d="M 705 405 C 775 390, 840 400, 915 420" strokeWidth="5.5" opacity="0.9" />
          <path d="M 685 348 C 705 280, 700 220, 682 155" strokeWidth="4.5" opacity="0.85" />
          <path d="M 755 375 C 810 325, 855 285, 905 250" strokeWidth="4.2" opacity="0.8" />
          <path d="M 815 398 C 855 425, 890 450, 925 480" strokeWidth="3.2" opacity="0.7" />

          {/* Upper Crown Canopy */}
          <path d="M 500 440 C 435 350, 380 260, 345 135" strokeWidth="8" />
          <path d="M 500 440 C 565 350, 620 260, 655 135" strokeWidth="8" />
          <path d="M 430 332 C 378 282, 338 242, 290 205" strokeWidth="4.8" opacity="0.9" />
          <path d="M 570 332 C 622 282, 662 242, 710 205" strokeWidth="4.8" opacity="0.9" />
          <path d="M 498 310 C 462 238, 444 175, 432 100" strokeWidth="5.5" opacity="0.9" />
          <path d="M 502 310 C 538 238, 556 175, 568 100" strokeWidth="5.5" opacity="0.9" />
          <path d="M 500 220 C 478 165, 470 125, 464 75" strokeWidth="3.8" opacity="0.75" />
          <path d="M 500 220 C 522 165, 530 125, 536 75" strokeWidth="3.8" opacity="0.75" />
        </g>

        {/* White-Hot Inner Light Core Pulse */}
        <g
          fill="none"
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="140 1260"
          opacity="0.95"
          style={{ animation: 'pathsSurge 5.5s linear infinite' }}
        >
          <path d="M 500 940 C 484 790, 522 655, 500 520 C 482 405, 514 300, 500 120" />
          <path d="M 498 545 C 415 470, 305 415, 165 335" />
          <path d="M 502 545 C 585 470, 695 415, 835 335" />
          <path d="M 500 440 C 435 350, 380 260, 345 135" />
          <path d="M 500 440 C 565 350, 620 260, 655 135" />
        </g>

        {/* Floating Golden Paths Motes */}
        <g fill="#fef9c3" filter="url(#heavyPathsGlow)">
          <circle cx="500" cy="530" r="7" opacity="0.95" />
          <circle cx="380" cy="452" r="3.5" style={{ animation: 'sandMoteFloat 3.8s ease-in-out infinite' }} />
          <circle cx="620" cy="452" r="3.5" style={{ animation: 'sandMoteFloat 4.3s ease-in-out infinite' }} />
          <circle cx="295" cy="405" r="2.8" style={{ animation: 'sandMoteFloat 4.8s ease-in-out infinite' }} />
          <circle cx="705" cy="405" r="2.8" style={{ animation: 'sandMoteFloat 3.6s ease-in-out infinite' }} />
          <circle cx="430" cy="332" r="3" style={{ animation: 'sandMoteFloat 4.5s ease-in-out infinite' }} />
          <circle cx="570" cy="332" r="3" style={{ animation: 'sandMoteFloat 4.1s ease-in-out infinite' }} />
        </g>
      </svg>
    </div>
  );
}
