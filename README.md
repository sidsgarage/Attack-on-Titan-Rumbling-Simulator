<img width="1696" height="387" alt="chrome_JXSB9qnYec" src="https://github.com/user-attachments/assets/19291032-ed64-42db-aad6-70fa5dedf77b" />
                              The Rumbling — Global Seismic Simulation

An interactive 3D planetary simulation visualizing *The Rumbling* across a real-time WebGL Earth. Built with **React, Three.js, React Three Fiber, three-globe, and GSAP**, the simulation models a multi-row phalanx of Colossal Titans led by the Founding Titan marching from Japan/Paradis along great-circle arcs toward any global target.

<img width="1184" height="426" alt="chrome_No7yuHoR4q" src="https://github.com/user-attachments/assets/1fa2ca1b-95bc-4a7f-babe-31b48480fb90" />
---

## Core Features

* **Interactive 3D Planetary Globe:** High-resolution specular oceans, bump-mapped topography, animated cloud layers, and switchable **Live UTC Solar**, **Day**, and **Night** lighting modes.
* **Global Target Selection:** Click anywhere on the 3D Earth, use one-click presets (*India, France, United States*), or search any city/country via OpenStreetMap Nominatim geocoding.
* **Founding & Colossal Titan Phalanx:** Procedural 34-vertebrae rim-lit Founding Titan flanked by 32 animated Colossal Titans with scorched magma trails, rising steam particles, and seismic camera tremors.
* **The Coordinate & Paths Dimension:** Toggleable glowing *Paths* pillar and branching golden canopy, plus an automatic nocturnal *Paths* broadcast sequence with synchronized subtitles before the march begins.
* **Tactical Counter-Measures:** Deploy the **Scout Regiment** (8 articulated Survey Corps figurines with ODM grapple cables and Thunder Spear nape detonations that slow the march) and observe **Global Alliance coastal artillery** fire when approaching landmasses.
* **Hybrid Audio Engine:** Synchronized MP3 playback (`/audio/eren-speech.mp3` and `/audio/footsteps.mp3`) with automatic Web Audio synthesizer fallbacks and pace-matched playback speed.


<img width="1234" height="495" alt="chrome_J3PnuvfTPI" src="https://github.com/user-attachments/assets/2b3ceeaa-15a8-4027-bc43-cb91f629e897" />

<img width="1826" height="698" alt="chrome_ITYuqMq5uL" src="https://github.com/user-attachments/assets/1808916e-ac13-44e1-bf75-0f21eb4679a1" />



---

## Tech Stack

* **Frontend:** React 18, Vite
* **3D & WebGL:** Three.js, `@react-three/fiber`, `@react-three/drei`, `three-globe`
* **Animation & Icons:** GSAP, `lucide-react`
* **Geocoding:** OpenStreetMap Nominatim API

---

## Local Setup & Cloning Workflow

### 1. Prerequisites
* **Node.js** (v18 or higher) and **npm**
* **Git**

### 2. Clone & Install
```bash
git clone https://github.com<your-username>/<your-repo-name>.git
cd <your-repo-name>
npm install
```

### 3. Add Optional Custom Audio Assets
Place your local MP3 tracks inside `public/audio/` (if omitted, built-in Web Audio synth effects run automatically):
* `public/audio/eren-speech.mp3` — Broadcast monologue played prior to march launch
* `public/audio/footsteps.mp3` — Looping seismic footstep audio during the march

### 4. Run Development Server
```bash
npm run dev
```
Open **`http://localhost:5173/`** in your browser and click **Initiate Simulation**.

### 5. Production Build
```bash
npm run build
```







<img width="1573" height="764" alt="nTK42L2Fys" src="https://github.com/user-attachments/assets/66ea284d-5a92-4d0b-91e1-d0094384a84d" />
<img width="1918" height="925" alt="MPAtTF3WE8" src="https://github.com/user-attachments/assets/2f3dbbf2-6742-4a19-9b7c-bcb216c81549" />
<img width="1905" height="917" alt="0D1JzfF4c6" src="https://github.com/user-attachments/assets/8f48c30e-77c3-44cb-a4cc-b50875b58b02" />
<img width="1920" height="928" alt="chrome_A5DPRau7nz" src="https://github.com/user-attachments/assets/9469c31d-2d59-4af0-89b5-19525f10ab71" />
<img width="502" height="345" alt="chrome_BRlOrm2yWo" src="https://github.com/user-attachments/assets/25744ff2-88bc-4338-9b26-e5f3f844f700" />


