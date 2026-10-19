/**
 * ============================================================================
 * INTERACTIVE 3D BEDROOM PORTFOLIO - ACEVA ARIE SADEWA
 * Built with Three.js (Procedural 3D Environment & Raycasting Interaction)
 * ============================================================================
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Global State
export const state = {
    isDayMode: false,
    soundEnabled: true,
    showHotspots: true,
    currentFocus: 'overview',
    isTransitioning: false,
    hoveredObject: null,
};

// Target Camera Presets (Positioned INSIDE the Room at eye-level)
const CAMERA_PRESETS = {
    overview: {
        pos: new THREE.Vector3(2.1, 2.05, 2.4),
        target: new THREE.Vector3(0.3, 1.65, -1.6),
        duration: 1.2
    },
    projects: {
        pos: new THREE.Vector3(0.6, 1.85, -1.0),
        target: new THREE.Vector3(0.6, 1.75, -2.25),
        duration: 1.1
    },
    about: {
        pos: new THREE.Vector3(1.5, 1.85, -0.3),
        target: new THREE.Vector3(0.6, 1.5, -1.15),
        duration: 1.1
    },
    skills: {
        pos: new THREE.Vector3(-1.8, 2.1, -0.5),
        target: new THREE.Vector3(-4.0, 2.2, -1.2),
        duration: 1.1
    },
    experience: {
        pos: new THREE.Vector3(-0.5, 2.2, -2.0),
        target: new THREE.Vector3(-2.2, 2.4, -4.3),
        duration: 1.1
    },
    contact: {
        pos: new THREE.Vector3(1.3, 1.9, -1.3),
        target: new THREE.Vector3(1.1, 1.5, -2.1),
        duration: 1.0
    }
};

let scene, camera, renderer, controls;
let raycaster, mouse;
let interactiveObjects = [];
let animators = [];
let lights = {};
let monitorCanvas, monitorCtx, monitorTexture;
let clockSecondHand, clockMinuteHand;
let particlesMesh;
let transitionState = null;

// Audio Synthesizer (Web Audio API - Zero External Dependencies)
const audioCtx = (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) 
    ? new (window.AudioContext || window.webkitAudioContext)() 
    : null;

function playSound(type = 'click') {
    if (!state.soundEnabled || !audioCtx) return;
    try {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        const now = audioCtx.currentTime;

        if (type === 'hover') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.04);
            gain.gain.setValueAtTime(0.02, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
            osc.start(now);
            osc.stop(now + 0.04);
        } else if (type === 'click') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(523.25, now); // C5
            osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.08); // E5
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.start(now);
            osc.stop(now + 0.12);
        } else if (type === 'whoosh') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(440, now + 0.2);
            gain.gain.setValueAtTime(0.04, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.25);
        }
    } catch (e) {
        // Silent audio fallback
    }
}

// ============================================================================
// INITIALIZATION
// ============================================================================
export function initBedroom3D() {
    try {
        const container = document.getElementById('webgl-container');
        if (!container) return;

        // 1. Scene Setup (Manchester United Warm Atmospheric Room)
        scene = new THREE.Scene();
        scene.background = new THREE.Color(state.isDayMode ? 0x241d24 : 0x0c090e);
        scene.fog = new THREE.FogExp2(state.isDayMode ? 0x241d24 : 0x0c090e, 0.02);

        // 2. Camera Setup (Wide-Angle Natural Eye-Level Interior Lens)
        const aspect = window.innerWidth / window.innerHeight;
        camera = new THREE.PerspectiveCamera(65, aspect, 0.1, 100);
        camera.position.copy(CAMERA_PRESETS.overview.pos);

        // 3. Renderer Setup
        renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('webgl-canvas'),
            antialias: true,
            powerPreference: 'high-performance',
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = state.isDayMode ? 1.2 : 1.05;

        // 4. Orbit Controls Setup (Strictly constrained INSIDE the room)
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.target.copy(CAMERA_PRESETS.overview.target);
        controls.minDistance = 0.4;
        controls.maxDistance = 4.2; // Prevents ever backing outside into empty void
        controls.maxPolarAngle = Math.PI / 2 + 0.06; // Don't go below floor
        controls.minPolarAngle = 0.25; // Don't clip through ceiling

        // 5. Raycasting Setup
        raycaster = new THREE.Raycaster();
        mouse = new THREE.Vector2();

        // 6. Build the 3D Room Environment (Full Interior Room + MUFC Theme + Photo Wall)
        setupLighting();
        buildRoomArchitecture();
        buildPhotoWall();
        buildManUtdMemorabilia();
        buildWorkstation();
        buildBookshelf();
        buildCorkboard();
        buildCozyBed();
        buildDoor();
        buildDecorAndPlants();
        setupAmbientParticles();

        // 7. Event Listeners
        setupEvents();

        // 8. Animation Loop
        animate();
    } catch (err) {
        console.error('Error in initBedroom3D:', err);
    } finally {
        // Hide loader cleanly
        setTimeout(() => {
            const loader = document.getElementById('scene-loader');
            if (loader) loader.classList.add('fade-out');
        }, 500);
    }
}

// ============================================================================
// LIGHTING SETUP
// ============================================================================
function setupLighting() {
    // Hemisphere ambient light
    lights.hemi = new THREE.HemisphereLight(
        state.isDayMode ? 0xffffff : 0x60a5fa,
        state.isDayMode ? 0x94a3b8 : 0x1e293b,
        state.isDayMode ? 1.0 : 0.72
    );
    scene.add(lights.hemi);

    // Directional Sun/Moon light coming through window
    lights.dir = new THREE.DirectionalLight(
        state.isDayMode ? 0xfffaed : 0x93c5fd,
        state.isDayMode ? 1.8 : 1.1
    );
    lights.dir.position.set(4, 9, -7);
    lights.dir.castShadow = true;
    lights.dir.shadow.mapSize.width = 2048;
    lights.dir.shadow.mapSize.height = 2048;
    lights.dir.shadow.camera.near = 1;
    lights.dir.shadow.camera.far = 30;
    lights.dir.shadow.camera.left = -7;
    lights.dir.shadow.camera.right = 7;
    lights.dir.shadow.camera.top = 7;
    lights.dir.shadow.camera.bottom = -7;
    lights.dir.shadow.bias = -0.0005;
    scene.add(lights.dir);

    // Warm Desk Lamp SpotLight
    lights.deskSpot = new THREE.SpotLight(0xffe8ba, 2.8, 8, Math.PI / 3.2, 0.45, 1.2);
    lights.deskSpot.position.set(-0.2, 2.6, -2.4);
    lights.deskSpot.target.position.set(0.6, 1.45, -2.2);
    lights.deskSpot.castShadow = true;
    lights.deskSpot.shadow.bias = -0.001;
    scene.add(lights.deskSpot);
    scene.add(lights.deskSpot.target);

    // Dedicated Keylight Spot on Aceva's character
    lights.acevaSpot = new THREE.SpotLight(0xfff1e6, 3.8, 9, Math.PI / 3.2, 0.45, 1.2);
    lights.acevaSpot.position.set(2.2, 3.2, 0.8);
    lights.acevaSpot.target.position.set(0.6, 1.3, -1.15);
    scene.add(lights.acevaSpot);
    scene.add(lights.acevaSpot.target);

    // Ceiling ambient warm/cool light for overall room balance
    lights.roomGlow = new THREE.PointLight(state.isDayMode ? 0xffedd5 : 0x6366f1, 0.9, 12);
    lights.roomGlow.position.set(-0.5, 3.6, 0);
    scene.add(lights.roomGlow);

    // Monitor screen subtle glow
    lights.screenGlow = new THREE.PointLight(0x06b6d4, 1.8, 4.5);
    lights.screenGlow.position.set(0.6, 2.1, -1.9);
    scene.add(lights.screenGlow);

    // Bedside night lamp
    lights.bedLamp = new THREE.PointLight(0xf59e0b, 1.4, 4);
    lights.bedLamp.position.set(4.0, 1.8, 0.4);
    scene.add(lights.bedLamp);

    // Neon LED strip under desk (Manchester United Crimson Glow)
    lights.ledStrip = new THREE.PointLight(0xda291c, state.isDayMode ? 0.6 : 2.2, 4.8);
    lights.ledStrip.position.set(0.6, 1.35, -2.1);
    scene.add(lights.ledStrip);
}

export function toggleDayNightMode() {
    state.isDayMode = !state.isDayMode;
    document.body.classList.toggle('day-mode', state.isDayMode);

    const targetBg = state.isDayMode ? 0xd6e4f0 : 0x080c16;
    scene.background.setHex(targetBg);
    scene.fog.color.setHex(targetBg);

    if (lights.hemi) {
        lights.hemi.color.setHex(state.isDayMode ? 0xffffff : 0x60a5fa);
        lights.hemi.groundColor.setHex(state.isDayMode ? 0x94a3b8 : 0x1e293b);
        lights.hemi.intensity = state.isDayMode ? 1.0 : 0.72;
    }

    if (lights.dir) {
        lights.dir.color.setHex(state.isDayMode ? 0xfffaed : 0x93c5fd);
        lights.dir.intensity = state.isDayMode ? 1.8 : 1.1;
    }

    if (lights.roomGlow) {
        lights.roomGlow.color.setHex(state.isDayMode ? 0xffedd5 : 0x6366f1);
        lights.roomGlow.intensity = state.isDayMode ? 1.1 : 0.9;
    }

    if (lights.ledStrip) {
        lights.ledStrip.intensity = state.isDayMode ? 0.2 : 1.2;
    }

    renderer.toneMappingExposure = state.isDayMode ? 1.15 : 1.05;
    playSound('click');
}

// ============================================================================
// PROCEDURAL TEXTURE GENERATORS
// ============================================================================
function createParquetTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#b58a63';
    ctx.fillRect(0, 0, 1024, 1024);

    const rows = 16;
    const cols = 8;
    const rowH = 1024 / rows;
    const colW = 1024 / cols;

    for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (colW / 2);
        for (let c = -1; c <= cols; c++) {
            const x = c * colW + offset;
            const y = r * rowH;
            const variation = (Math.sin(r * 4.3 + c * 2.1) + 1) * 0.5;
            const baseL = 48 + variation * 10;
            ctx.fillStyle = `hsl(28, 38%, ${baseL}%)`;
            ctx.fillRect(x + 1, y + 1, colW - 2, rowH - 2);

            // Wood grain lines
            ctx.strokeStyle = `rgba(80, 45, 20, 0.12)`;
            ctx.lineWidth = 1;
            for (let i = 0; i < 4; i++) {
                ctx.beginPath();
                ctx.moveTo(x, y + (i + 1) * (rowH / 5));
                ctx.lineTo(x + colW, y + (i + 1) * (rowH / 5));
                ctx.stroke();
            }
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2.5, 2.5);
    return texture;
}

function createRugTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Base circle dark border
    ctx.fillStyle = '#141416';
    ctx.beginPath();
    ctx.arc(512, 512, 500, 0, Math.PI * 2);
    ctx.fill();

    // Red Devils Outer Crimson Ring
    ctx.fillStyle = '#da291c';
    ctx.beginPath();
    ctx.arc(512, 512, 480, 0, Math.PI * 2);
    ctx.fill();

    // Gold Trim Ring
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#fbe122';
    ctx.beginPath();
    ctx.arc(512, 512, 450, 0, Math.PI * 2);
    ctx.stroke();

    // Inner Deep Matte Charcoal Center
    ctx.fillStyle = '#121216';
    ctx.beginPath();
    ctx.arc(512, 512, 430, 0, Math.PI * 2);
    ctx.fill();

    // Inner Red Ring
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#da291c';
    ctx.beginPath();
    ctx.arc(512, 512, 400, 0, Math.PI * 2);
    ctx.stroke();

    // Central Crimson Circle
    ctx.fillStyle = '#da291c';
    ctx.beginPath();
    ctx.arc(512, 512, 320, 0, Math.PI * 2);
    ctx.fill();

    // Gold Text & Heraldry
    ctx.fillStyle = '#fbe122';
    ctx.font = '900 68px "Inter", "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MANCHESTER', 512, 300);
    ctx.fillText('UNITED', 512, 370);

    // Stars & Year
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px "Inter", sans-serif';
    ctx.fillText('★ 1878 ★', 512, 440);

    // Red Devils
    ctx.fillStyle = '#fbe122';
    ctx.font = '900 60px "Inter", "Arial Black", sans-serif';
    ctx.fillText('RED DEVILS', 512, 530);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px "Inter", sans-serif';
    ctx.fillText('THEATRE OF DREAMS', 512, 595);

    // Gold border ring
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#fbe122';
    ctx.beginPath();
    ctx.arc(512, 512, 230, 0, Math.PI * 2);
    ctx.stroke();

    // Outer woven fringe
    ctx.strokeStyle = '#fbe122';
    ctx.lineWidth = 6;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.arc(512, 512, 490, 0, Math.PI * 2);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    return tex;
}

function createCorkTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#bf8b5a';
    ctx.fillRect(0, 0, 512, 512);

    // Cork noise
    for (let i = 0; i < 4000; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 512;
        const r = Math.random() * 2.5 + 0.5;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(100, 55, 25, 0.18)' : 'rgba(230, 180, 120, 0.22)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    return new THREE.CanvasTexture(canvas);
}

// Live Simulated VS Code IDE Canvas Texture
function setupMonitorCanvas() {
    monitorCanvas = document.createElement('canvas');
    monitorCanvas.width = 1024;
    monitorCanvas.height = 512;
    monitorCtx = monitorCanvas.getContext('2d');

    monitorTexture = new THREE.CanvasTexture(monitorCanvas);
    monitorTexture.anisotropy = 8;

    let lineIndex = 0;
    const codeLines = [
        "<?php",
        "namespace App\\Http\\Controllers;",
        "",
        "// Aceva Arie Sadewa - Full-Stack & Mobile Engineer",
        "class PortfolioController extends Controller {",
        "    public function index() {",
        "        $stack = ['Laravel', 'Flutter', 'Dart', 'MySQL'];",
        "        $status = 'Crafting clean architectures...';",
        "        return view('portfolio.bedroom3d', compact('stack'));",
        "    }",
        "}",
        "",
        "// Active Projects: Arthico, TiaraFin, Zakat, LMS...",
        "echo 'Running on port 8000 -> Welcome to my 3D Room!';"
    ];

    function drawIDE() {
        // Dark editor background
        monitorCtx.fillStyle = '#0d1117';
        monitorCtx.fillRect(0, 0, 1024, 512);

        // VS Code Title Bar
        monitorCtx.fillStyle = '#161b22';
        monitorCtx.fillRect(0, 0, 1024, 40);

        // Mac/Window buttons
        monitorCtx.fillStyle = '#ff5f56';
        monitorCtx.beginPath(); monitorCtx.arc(24, 20, 6, 0, Math.PI * 2); monitorCtx.fill();
        monitorCtx.fillStyle = '#ffbd2e';
        monitorCtx.beginPath(); monitorCtx.arc(44, 20, 6, 0, Math.PI * 2); monitorCtx.fill();
        monitorCtx.fillStyle = '#27c93f';
        monitorCtx.beginPath(); monitorCtx.arc(64, 20, 6, 0, Math.PI * 2); monitorCtx.fill();

        // Tabs
        monitorCtx.fillStyle = '#1f242c';
        monitorCtx.fillRect(100, 6, 220, 34);
        monitorCtx.fillStyle = '#38bdf8';
        monitorCtx.font = 'bold 15px "JetBrains Mono", monospace';
        monitorCtx.fillText("⚡ PortfolioController.php", 115, 28);

        monitorCtx.fillStyle = '#161b22';
        monitorCtx.fillRect(325, 6, 170, 34);
        monitorCtx.fillStyle = '#64748b';
        monitorCtx.fillText("📱 main.dart", 340, 28);

        // Sidebar
        monitorCtx.fillStyle = '#090d16';
        monitorCtx.fillRect(0, 40, 60, 472);
        monitorCtx.fillStyle = '#38bdf8';
        monitorCtx.fillText("📂", 20, 80);
        monitorCtx.fillText("🔍", 20, 120);
        monitorCtx.fillText("🐙", 20, 160);

        // Line Numbers & Code
        monitorCtx.font = '16px "JetBrains Mono", monospace';
        for (let i = 0; i < codeLines.length; i++) {
            const y = 80 + i * 28;
            monitorCtx.fillStyle = '#484f58';
            monitorCtx.fillText(String(i + 1).padStart(2, ' '), 80, y);

            // Syntax coloring
            const line = codeLines[i];
            if (line.startsWith('//')) {
                monitorCtx.fillStyle = '#6e7681';
            } else if (line.includes('class') || line.includes('public function') || line.includes('namespace')) {
                monitorCtx.fillStyle = '#ff7b72';
            } else if (line.includes('$')) {
                monitorCtx.fillStyle = '#79c0ff';
            } else if (line.includes('return') || line.includes('echo')) {
                monitorCtx.fillStyle = '#d2a8ff';
            } else {
                monitorCtx.fillStyle = '#e6edf3';
            }
            monitorCtx.fillText(line, 125, y);
        }

        // Blinking cursor
        if (Math.floor(Date.now() / 450) % 2 === 0) {
            monitorCtx.fillStyle = '#38bdf8';
            monitorCtx.fillRect(125 + codeLines[codeLines.length - 1].length * 9.6, 80 + (codeLines.length - 1) * 28 - 14, 10, 18);
        }

        monitorTexture.needsUpdate = true;
    }

    setInterval(drawIDE, 400);
    drawIDE();
}

// ============================================================================
// ROOM ARCHITECTURE (Fully Enclosed Room - No Empty Space / Void)
// ============================================================================
function buildRoomArchitecture() {
    const roomWidth = 9.0;
    const roomHeight = 4.6;
    const roomDepth = 9.0;

    // Floor (Real Dark Parquet Wood)
    const floorGeo = new THREE.PlaneGeometry(roomWidth, roomDepth);
    const floorMat = new THREE.MeshStandardMaterial({
        map: createParquetTexture(),
        roughness: 0.35,
        metalness: 0.1,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Wall Material - Sleek Manchester United Dark Charcoal
    const wallMat = new THREE.MeshStandardMaterial({
        color: state.isDayMode ? 0x27242c : 0x121118,
        roughness: 0.88,
    });

    // Accent Wall Material (Back wall behind desk & bed)
    const accentWallMat = new THREE.MeshStandardMaterial({
        color: state.isDayMode ? 0x221a22 : 0x0f0b12,
        roughness: 0.85,
    });

    // 1. Back Wall (Z negative)
    const backWallGeo = new THREE.PlaneGeometry(roomWidth, roomHeight);
    const backWall = new THREE.Mesh(backWallGeo, accentWallMat);
    backWall.position.set(0, roomHeight / 2, -roomDepth / 2);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // 2. Left Wall (X negative - Bookshelf & Photo Wall)
    const leftWallGeo = new THREE.PlaneGeometry(roomDepth, roomHeight);
    const leftWall = new THREE.Mesh(leftWallGeo, wallMat);
    leftWall.position.set(-roomWidth / 2, roomHeight / 2, 0);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    // 3. Right Wall (X positive - Bedside & Window)
    const rightWallGeo = new THREE.PlaneGeometry(roomDepth, roomHeight);
    const rightWall = new THREE.Mesh(rightWallGeo, wallMat);
    rightWall.position.set(roomWidth / 2, roomHeight / 2, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = true;
    scene.add(rightWall);

    // 4. Front Wall (Z positive - Encloses the room completely)
    const frontWallGeo = new THREE.PlaneGeometry(roomWidth, roomHeight);
    const frontWall = new THREE.Mesh(frontWallGeo, wallMat);
    frontWall.position.set(0, roomHeight / 2, roomDepth / 2);
    frontWall.rotation.y = Math.PI;
    frontWall.receiveShadow = true;
    scene.add(frontWall);

    // 5. Ceiling (Encloses the room overhead - No empty void)
    const ceilingGeo = new THREE.PlaneGeometry(roomWidth, roomDepth);
    const ceilingMat = new THREE.MeshStandardMaterial({
        color: 0x0c0b10,
        roughness: 0.9,
    });
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.position.set(0, roomHeight, 0);
    ceiling.rotation.x = Math.PI / 2;
    scene.add(ceiling);

    // Floor Baseboards
    const skirtingMat = new THREE.MeshStandardMaterial({ color: 0x18141c, roughness: 0.5 });
    const backSkirting = new THREE.Mesh(new THREE.BoxGeometry(roomWidth, 0.14, 0.04), skirtingMat);
    backSkirting.position.set(0, 0.07, -roomDepth / 2 + 0.02);
    scene.add(backSkirting);

    const leftSkirting = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, roomDepth), skirtingMat);
    leftSkirting.position.set(-roomWidth / 2 + 0.02, 0.07, 0);
    scene.add(leftSkirting);

    const rightSkirting = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, roomDepth), skirtingMat);
    rightSkirting.position.set(roomWidth / 2 - 0.02, 0.07, 0);
    scene.add(rightSkirting);

    // Circular Manchester United Rug
    const rugGeo = new THREE.CircleGeometry(2.3, 48);
    const rugMat = new THREE.MeshStandardMaterial({
        map: createRugTexture(),
        roughness: 0.9,
    });
    const rug = new THREE.Mesh(rugGeo, rugMat);
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0.6, 0.005, -1.5);
    rug.receiveShadow = true;
    scene.add(rug);

    // Scenic Window on Back Wall
    buildScenicWindow();
}

// ============================================================================
// WALL GALLERY: FRAMED PHOTOS OF ACEVA (Requirement 7)
// ============================================================================
function buildPhotoWall() {
    const photoWallGroup = new THREE.Group();
    // Positioned on the Left Wall (X = -4.42)
    photoWallGroup.position.set(-4.42, 2.5, 1.4);
    photoWallGroup.rotation.y = Math.PI / 2;

    const textureLoader = new THREE.TextureLoader();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4, metalness: 0.6 });
    const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xfbe122, roughness: 0.3, metalness: 0.8 });
    const brassLightMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });

    const photosData = [
        { file: '/images/photo3.png', title: 'Aceva - Jas Formal', desc: 'Foto Profil Profesional', x: -1.35, w: 0.95, h: 1.25 },
        { file: '/images/photo1.jpg', title: 'Aceva - Busana Batik', desc: 'Aktivitas & Komunitas', x: 0, w: 0.95, h: 1.25 },
        { file: '/images/photo2.jpg', title: 'Aceva - Pembicara Podium', desc: 'Ketua BEM & MPM', x: 1.35, w: 0.95, h: 1.25 }
    ];

    photosData.forEach((item) => {
        const itemGroup = new THREE.Group();
        itemGroup.position.set(item.x, 0, 0);

        // Outer Dark Wood/Metal Frame
        const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(item.w + 0.12, item.h + 0.12, 0.04), frameMat);
        itemGroup.add(frameMesh);

        // Gold Inner Bevel Rim
        const goldRim = new THREE.Mesh(new THREE.BoxGeometry(item.w + 0.03, item.h + 0.03, 0.042), goldTrimMat);
        itemGroup.add(goldRim);

        // Real Photo Texture Plane
        const photoTex = textureLoader.load(item.file);
        photoTex.colorSpace = THREE.SRGBColorSpace;
        const photoMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(item.w, item.h),
            new THREE.MeshStandardMaterial({ map: photoTex, roughness: 0.35 })
        );
        photoMesh.position.z = 0.024;
        itemGroup.add(photoMesh);

        // Brass Picture Spotlight above the frame
        const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 12), brassLightMat);
        lampArm.position.set(0, item.h / 2 + 0.12, 0.08);
        lampArm.rotation.x = Math.PI / 4;
        itemGroup.add(lampArm);

        const lampShade = new THREE.Mesh(new THREE.BoxGeometry(item.w * 0.55, 0.035, 0.06), brassLightMat);
        lampShade.position.set(0, item.h / 2 + 0.20, 0.15);
        itemGroup.add(lampShade);

        // Soft Warm Picture Light
        const pLight = new THREE.PointLight(0xfff5eb, 0.85, 2.5);
        pLight.position.set(0, item.h / 2 + 0.15, 0.25);
        itemGroup.add(pLight);

        // Make interactive: clicking opens About/Profile modal
        registerInteractiveObject(photoMesh, 'about', item.title, item.desc + ' — Klik untuk Profil Lengkap');

        photoWallGroup.add(itemGroup);
    });

    // Gallery Title Plaque
    const plaqueMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 });
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 0.02), plaqueMat);
    plaque.position.set(0, 0.95, 0.01);
    photoWallGroup.add(plaque);

    createHotspotBadge(photoWallGroup, '👤 GALERI FOTO ACEVA', 'about', new THREE.Vector3(0, 1.35, 0.2));

    scene.add(photoWallGroup);
}

// ============================================================================
// MANCHESTER UNITED THEMED MEMORABILIA (Requirement 8)
// ============================================================================
function buildManUtdMemorabilia() {
    const textureLoader = new THREE.TextureLoader();

    // 1. Large Manchester United Theatre of Dreams Poster (Back Wall above desk)
    const posterGroup = new THREE.Group();
    posterGroup.position.set(-1.4, 3.25, -4.44);

    const posterTex = textureLoader.load('/images/manutd_poster.png');
    posterTex.colorSpace = THREE.SRGBColorSpace;

    // Gold Outer Frame
    const goldFrameMat = new THREE.MeshStandardMaterial({ color: 0xfbe122, metalness: 0.85, roughness: 0.25 });
    const posterFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.6, 0.05), goldFrameMat);
    posterGroup.add(posterFrame);

    // Poster Graphic
    const posterMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 1.5),
        new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.4 })
    );
    posterMesh.position.z = 0.03;
    posterGroup.add(posterMesh);

    // Glowing United Red Neon Backlight behind the frame
    const posterLight = new THREE.PointLight(0xda291c, 2.2, 4.5);
    posterLight.position.set(0, 0, 0.3);
    posterGroup.add(posterLight);

    // Red Neon tube along top & bottom of poster
    const redNeonMat = new THREE.MeshBasicMaterial({ color: 0xda291c });
    const topNeon = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.35, 12), redNeonMat);
    topNeon.rotation.z = Math.PI / 2;
    topNeon.position.set(0, 0.82, 0.03);
    posterGroup.add(topNeon);

    const btmNeon = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.35, 12), redNeonMat);
    btmNeon.rotation.z = Math.PI / 2;
    btmNeon.position.set(0, -0.82, 0.03);
    posterGroup.add(btmNeon);

    scene.add(posterGroup);

    // 2. Manchester United Scarf Draped on the Wall
    const scarfGroup = new THREE.Group();
    scarfGroup.position.set(3.8, 2.9, -4.43);

    const scarfMat = new THREE.MeshStandardMaterial({ color: 0xda291c, roughness: 0.85 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });

    const scarfBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.28, 0.03), scarfMat);
    scarfGroup.add(scarfBase);

    // White stripes
    [-0.5, -0.2, 0.2, 0.5].forEach(x => {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.032), whiteMat);
        stripe.position.x = x;
        scarfGroup.add(stripe);
    });

    scene.add(scarfGroup);
}

function buildScenicWindow() {
    const winGroup = new THREE.Group();
    winGroup.position.set(1.4, 2.7, -4.48);

    // Window Outer Frame
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
    const frameH = 2.2;
    const frameW = 2.4;

    // Window Pane Glass
    const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x93c5fd,
        transmission: 0.8,
        opacity: 0.85,
        transparent: true,
        roughness: 0.1,
        ior: 1.5,
    });
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(frameW - 0.1, frameH - 0.1), glassMat);
    winGroup.add(glass);

    // Outer Frame borders
    const borderTop = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.2, 0.08, 0.12), frameMat);
    borderTop.position.y = frameH / 2;
    winGroup.add(borderTop);

    const borderBottom = new THREE.Mesh(new THREE.BoxGeometry(frameW + 0.3, 0.12, 0.2), frameMat);
    borderBottom.position.y = -frameH / 2;
    winGroup.add(borderBottom);

    const borderLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, frameH, 0.12), frameMat);
    borderLeft.position.x = -frameW / 2;
    winGroup.add(borderLeft);

    const borderRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, frameH, 0.12), frameMat);
    borderRight.position.x = frameW / 2;
    winGroup.add(borderRight);

    // Window crossbars
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.04, frameH, 0.06), frameMat);
    winGroup.add(barV);
    const barH = new THREE.Mesh(new THREE.BoxGeometry(frameW, 0.04, 0.06), frameMat);
    barH.position.y = 0.2;
    winGroup.add(barH);

    // Window Background Horizon Mesh (Outside View)
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 512;
    skyCanvas.height = 512;
    const sCtx = skyCanvas.getContext('2d');
    const grad = sCtx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#0c1222');
    grad.addColorStop(0.6, '#1e293b');
    grad.addColorStop(1, '#0284c7');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 512, 512);

    // City lights / stars outside window
    sCtx.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) {
        sCtx.beginPath();
        sCtx.arc(Math.random() * 512, Math.random() * 250, Math.random() * 2, 0, Math.PI * 2);
        sCtx.fill();
    }
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    const skyMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(3.5, 3.0),
        new THREE.MeshBasicMaterial({ map: skyTex })
    );
    skyMesh.position.set(0, 0, -0.2);
    winGroup.add(skyMesh);

    scene.add(winGroup);
}

// ============================================================================
// DEVELOPER WORKSTATION
// ============================================================================
function buildWorkstation() {
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0.6, 0, -2.3);

    // Wood Desk Top
    const deskMat = new THREE.MeshStandardMaterial({
        color: 0x3d271d,
        roughness: 0.4,
        metalness: 0.05,
    });
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.08, 1.4), deskMat);
    tableTop.position.y = 1.45;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    deskGroup.add(tableTop);

    // Steel Desk Legs (Trestle / Minimalist)
    const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.8 });
    const legPositions = [
        [-1.4, 0.72, -0.55],
        [-1.4, 0.72, 0.55],
        [1.4, 0.72, -0.55],
        [1.4, 0.72, 0.55],
    ];
    legPositions.forEach(([x, y, z]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.44, 16), legMat);
        leg.position.set(x, y, z);
        leg.castShadow = true;
        deskGroup.add(leg);
    });

    // Cross brace between legs
    const brace = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.04, 0.04), legMat);
    brace.position.set(0, 0.4, -0.55);
    deskGroup.add(brace);

    // Felt Desk Mat / Pad
    const padMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.01, 0.85), padMat);
    pad.position.set(0, 1.495, 0.05);
    pad.receiveShadow = true;
    deskGroup.add(pad);

    // Main Ultrawide Curved Monitor (INTERACTIVE: PROJECTS)
    setupMonitorCanvas();
    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(0, 1.5, -0.15);

    // Stand base
    const standMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.3 });
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.02, 0.28), standMat);
    standBase.position.y = 0.01;
    monitorGroup.add(standBase);

    // Stand arm
    const standArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 16), standMat);
    standArm.position.set(0, 0.24, -0.06);
    standArm.rotation.x = 0.15;
    monitorGroup.add(standArm);

    // Monitor Screen Mesh (Curved / Beveled Look)
    const screenGeo = new THREE.BoxGeometry(1.65, 0.72, 0.04);
    const screenMat = new THREE.MeshStandardMaterial({
        map: monitorTexture,
        roughness: 0.2,
        emissive: 0x06b6d4,
        emissiveMap: monitorTexture,
        emissiveIntensity: 0.45,
    });
    const monitorScreen = new THREE.Mesh(screenGeo, screenMat);
    monitorScreen.position.set(0, 0.58, 0);
    monitorScreen.castShadow = true;
    monitorGroup.add(monitorScreen);

    // Mark as interactive object
    registerInteractiveObject(monitorScreen, 'projects', '🖥️ Monitor Kerja', 'Klik untuk melihat Proyek Pilihan');
    createHotspotBadge(monitorScreen, '🖥️ PROYEK GITHUB', 'projects', new THREE.Vector3(0, 0.72, 0));

    // Vertical Secondary Monitor
    const vertMonGroup = new THREE.Group();
    vertMonGroup.position.set(1.05, 1.5, -0.05);
    vertMonGroup.rotation.y = -0.35;

    const vertStand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 16), standMat);
    vertStand.position.set(0, 0.24, -0.05);
    vertMonGroup.add(vertStand);

    const vertScreenGeo = new THREE.BoxGeometry(0.45, 0.75, 0.04);
    const vertScreen = new THREE.Mesh(vertScreenGeo, screenMat);
    vertScreen.position.set(0, 0.58, 0);
    vertMonGroup.add(vertScreen);
    registerInteractiveObject(vertScreen, 'projects', '🖥️ Monitor Terminal', 'Klik untuk melihat Proyek GitHub');
    deskGroup.add(vertMonGroup);

    deskGroup.add(monitorGroup);

    // Mechanical Keyboard
    const kbGroup = new THREE.Group();
    kbGroup.position.set(0, 1.505, 0.18);
    const kbBase = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.03, 0.22), standMat);
    kbGroup.add(kbBase);

    // Keycaps visual
    const keyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
    const keys = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.02, 0.19), keyMat);
    keys.position.y = 0.02;
    kbGroup.add(keys);
    deskGroup.add(kbGroup);

    // Ergonomic Mouse
    const mouseGeo = new THREE.BoxGeometry(0.1, 0.045, 0.16);
    const mouseMesh = new THREE.Mesh(mouseGeo, standMat);
    mouseMesh.position.set(0.55, 1.52, 0.18);
    deskGroup.add(mouseMesh);

    // Modern Angle-poise Desk Lamp
    buildDeskLamp(deskGroup);

    // Ceramic Coffee Mug
    const mugMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.12, 16), mugMat);
    mug.position.set(-0.75, 1.56, 0.2);
    mug.castShadow = true;
    deskGroup.add(mug);

    // Smartphone on Charging Stand (INTERACTIVE: CONTACT)
    const phoneGroup = new THREE.Group();
    phoneGroup.position.set(1.1, 1.5, 0.32);
    phoneGroup.rotation.y = -0.4;

    const phoneBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.015, 0.22),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.8 })
    );
    phoneGroup.add(phoneBody);

    const phoneScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.11, 0.21),
        new THREE.MeshStandardMaterial({
            color: 0x0284c7,
            emissive: 0x0284c7,
            emissiveIntensity: 0.8,
            roughness: 0.1
        })
    );
    phoneScreen.rotation.x = -Math.PI / 2;
    phoneScreen.position.y = 0.01;
    phoneGroup.add(phoneScreen);

    registerInteractiveObject(phoneBody, 'contact', '📱 Ponsel / Kontak', 'Klik untuk Hubungi Saya & Sosial Media');
    createHotspotBadge(phoneBody, '✉️ HUBUNGI SAYA', 'contact', new THREE.Vector3(0, 0.42, 0));
    deskGroup.add(phoneGroup);

    // Developer Ergonomic Chair (INTERACTIVE: ABOUT ME)
    buildDeveloperChair(deskGroup);

    scene.add(deskGroup);
}

function buildDeskLamp(parentGroup) {
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-1.15, 1.49, -0.2);

    const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.2 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.2 });

    // Base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.03, 24), metalMat);
    lampGroup.add(base);

    // Lower Arm
    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.55, 12), metalMat);
    arm1.position.set(0.12, 0.28, 0);
    arm1.rotation.z = -0.4;
    lampGroup.add(arm1);

    // Joint
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), brassMat);
    joint.position.set(0.24, 0.52, 0);
    lampGroup.add(joint);

    // Upper Arm
    const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 12), metalMat);
    arm2.position.set(0.42, 0.65, 0);
    arm2.rotation.z = 0.7;
    lampGroup.add(arm2);

    // Shade (Conical)
    const shadeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 });
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 24, 1, true), shadeMat);
    shade.position.set(0.62, 0.74, 0);
    shade.rotation.z = -0.9;
    lampGroup.add(shade);

    // Light Bulb
    const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.04, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffedd5 })
    );
    bulb.position.set(0.62, 0.72, 0);
    lampGroup.add(bulb);

    parentGroup.add(lampGroup);
}

function buildDeveloperChair(parentGroup) {
    const chairGroup = new THREE.Group();
    chairGroup.position.set(0, 0, 0.95);
    chairGroup.rotation.y = 0.65; // Angled comfortably facing the visitor & camera

    const meshMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.7 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9, roughness: 0.1 });

    // 5-Star Caster Base
    const baseCol = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.45, 16), chromeMat);
    baseCol.position.y = 0.25;
    chairGroup.add(baseCol);

    for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.03, 0.05), chromeMat);
        arm.position.set(Math.cos(angle) * 0.18, 0.08, Math.sin(angle) * 0.18);
        arm.rotation.y = -angle;
        chairGroup.add(arm);

        // Wheel
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 12), meshMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(Math.cos(angle) * 0.36, 0.03, Math.sin(angle) * 0.36);
        chairGroup.add(wheel);
    }

    // Seat Cushion
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.1, 0.65), meshMat);
    seat.position.y = 0.55;
    seat.castShadow = true;
    chairGroup.add(seat);

    // Ergonomic Backrest
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.75, 0.08), meshMat);
    backrest.position.set(0, 0.98, -0.28);
    backrest.rotation.x = -0.1;
    backrest.castShadow = true;
    chairGroup.add(backrest);

    // Headrest
    const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.08), meshMat);
    headrest.position.set(0, 1.45, -0.32);
    chairGroup.add(headrest);

    // Armrests
    [-0.34, 0.34].forEach(x => {
        const armRest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.32), meshMat);
        armRest.position.set(x, 0.85, -0.05);
        chairGroup.add(armRest);

        const support = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 12), chromeMat);
        support.position.set(x, 0.7, -0.05);
        chairGroup.add(support);
    });

    // 3D Avatar of Aceva sitting on the chair!
    buildAcevaCharacter(chairGroup);

    parentGroup.add(chairGroup);
}

function buildAcevaCharacter(chairGroup) {
    const acevaGroup = new THREE.Group();
    // Position Aceva seated on the chair cushion
    acevaGroup.position.set(0, 0.55, 0.04);

    const textureLoader = new THREE.TextureLoader();
    const faceTex = textureLoader.load('/images/aceva_face.png');
    faceTex.colorSpace = THREE.SRGBColorSpace;

    // Materials
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65 }); // Formal black suit
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }); // White dress shirt
    const tieMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.4 }); // Dark tie
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a27e, roughness: 0.6 }); // Skin tone
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.9 }); // Dark wavy hair
    const glassesMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 }); // Silver glasses frame

    // 1. Torso (Formal Suit Jacket)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.32), suitMat);
    torso.position.set(0, 0.34, -0.05);
    torso.castShadow = true;
    acevaGroup.add(torso);

    // White Shirt Inner V-collar
    const shirt = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.36), shirtMat);
    shirt.position.set(0, 0.38, 0.115);
    acevaGroup.add(shirt);

    // Black Necktie
    const tie = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.30), tieMat);
    tie.position.set(0, 0.35, 0.117);
    acevaGroup.add(tie);

    // Suit Lapels
    const lapelGeo = new THREE.BoxGeometry(0.08, 0.36, 0.02);
    const lapelLeft = new THREE.Mesh(lapelGeo, suitMat);
    lapelLeft.position.set(-0.11, 0.38, 0.12);
    lapelLeft.rotation.z = -0.15;
    acevaGroup.add(lapelLeft);

    const lapelRight = new THREE.Mesh(lapelGeo, suitMat);
    lapelRight.position.set(0.11, 0.38, 0.12);
    lapelRight.rotation.z = 0.15;
    acevaGroup.add(lapelRight);

    // 2. Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.12, 16), skinMat);
    neck.position.set(0, 0.66, -0.04);
    acevaGroup.add(neck);

    // 3. Head (with actual Face Photo)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.84, -0.02);

    // Multi-material cube with Aceva's face on front (+Z)
    const headMaterials = [
        skinMat,  // right (+X)
        skinMat,  // left (-X)
        hairMat,  // top (+Y)
        skinMat,  // bottom (-Y)
        new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.45 }), // front (+Z) with Aceva's face
        hairMat   // back (-Z)
    ];
    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.30), headMaterials);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    // Wavy Hair Volume (Center-parted curtains hairstyle matching photo)
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.32), hairMat);
    hairTop.position.set(0, 0.18, 0.02);
    headGroup.add(hairTop);

    // Curtains fringe on forehead
    const hairLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.06), hairMat);
    hairLeft.position.set(-0.10, 0.10, 0.16);
    hairLeft.rotation.z = -0.2;
    headGroup.add(hairLeft);

    const hairRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.06), hairMat);
    hairRight.position.set(0.10, 0.10, 0.16);
    hairRight.rotation.z = 0.2;
    headGroup.add(hairRight);

    // Glasses Frame
    const glassesGroup = new THREE.Group();
    glassesGroup.position.set(0, 0.02, 0.16);

    const rimGeo = new THREE.RingGeometry(0.045, 0.055, 16);
    const rimLeft = new THREE.Mesh(rimGeo, glassesMat);
    rimLeft.position.set(-0.075, 0, 0);
    glassesGroup.add(rimLeft);

    const rimRight = new THREE.Mesh(rimGeo, glassesMat);
    rimRight.position.set(0.075, 0, 0);
    glassesGroup.add(rimRight);

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.01, 0.01), glassesMat);
    bridge.position.set(0, 0, 0);
    glassesGroup.add(bridge);

    const templeLeft = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.15), glassesMat);
    templeLeft.position.set(-0.125, 0, -0.075);
    glassesGroup.add(templeLeft);

    const templeRight = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.15), glassesMat);
    templeRight.position.set(0.125, 0, -0.075);
    glassesGroup.add(templeRight);

    headGroup.add(glassesGroup);

    // Developer Headset (Gaming Headphones with Glowing Cyan Rings)
    const headsetMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.8 });
    const cyanLedMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

    const bandGeo = new THREE.TorusGeometry(0.20, 0.02, 12, 24, Math.PI);
    const band = new THREE.Mesh(bandGeo, headsetMat);
    band.position.set(0, 0.16, 0);
    headGroup.add(band);

    [-0.19, 0.19].forEach(x => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16), headsetMat);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(x, 0, 0);
        headGroup.add(cup);

        const ring = new THREE.Mesh(new THREE.RingGeometry(0.042, 0.058, 16), cyanLedMat);
        ring.rotation.y = x > 0 ? Math.PI / 2 : -Math.PI / 2;
        ring.position.set(x > 0 ? x + 0.026 : x - 0.026, 0, 0);
        headGroup.add(ring);
    });

    acevaGroup.add(headGroup);

    // 4. Arms & Hands (Typing / Working Posture)
    const armGeo = new THREE.CylinderGeometry(0.055, 0.05, 0.32, 12);

    // Left Arm
    const leftArmUpper = new THREE.Mesh(armGeo, suitMat);
    leftArmUpper.position.set(-0.30, 0.40, 0.02);
    leftArmUpper.rotation.set(0.4, 0, 0.25);
    acevaGroup.add(leftArmUpper);

    const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.34, 12), suitMat);
    leftForearm.position.set(-0.20, 0.30, 0.26);
    leftForearm.rotation.set(1.4, -0.2, 0.3);
    acevaGroup.add(leftForearm);

    const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.11), skinMat);
    leftHand.position.set(-0.12, 0.30, 0.44);
    acevaGroup.add(leftHand);

    // Right Arm
    const rightArmUpper = new THREE.Mesh(armGeo, suitMat);
    rightArmUpper.position.set(0.30, 0.40, 0.02);
    rightArmUpper.rotation.set(0.4, 0, -0.25);
    acevaGroup.add(rightArmUpper);

    const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.34, 12), suitMat);
    rightForearm.position.set(0.20, 0.30, 0.26);
    rightForearm.rotation.set(1.4, 0.2, -0.3);
    acevaGroup.add(rightForearm);

    const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.11), skinMat);
    rightHand.position.set(0.12, 0.30, 0.44);
    acevaGroup.add(rightHand);

    // 5. Legs & Pants (Sitting)
    const thighGeo = new THREE.BoxGeometry(0.18, 0.16, 0.42);
    const thighLeft = new THREE.Mesh(thighGeo, suitMat);
    thighLeft.position.set(-0.14, 0.08, 0.18);
    acevaGroup.add(thighLeft);

    const thighRight = new THREE.Mesh(thighGeo, suitMat);
    thighRight.position.set(0.14, 0.08, 0.18);
    acevaGroup.add(thighRight);

    // Shins
    const shinGeo = new THREE.BoxGeometry(0.15, 0.48, 0.15);
    const shinLeft = new THREE.Mesh(shinGeo, suitMat);
    shinLeft.position.set(-0.14, -0.20, 0.38);
    acevaGroup.add(shinLeft);

    const shinRight = new THREE.Mesh(shinGeo, suitMat);
    shinRight.position.set(0.14, -0.20, 0.38);
    acevaGroup.add(shinRight);

    // Leather Shoes
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.3 });
    const shoeGeo = new THREE.BoxGeometry(0.14, 0.09, 0.26);
    const shoeLeft = new THREE.Mesh(shoeGeo, shoeMat);
    shoeLeft.position.set(-0.14, -0.44, 0.42);
    acevaGroup.add(shoeLeft);

    const shoeRight = new THREE.Mesh(shoeGeo, shoeMat);
    shoeRight.position.set(0.14, -0.44, 0.42);
    acevaGroup.add(shoeRight);

    // Register Aceva as Interactive
    registerInteractiveObject(headMesh, 'about', '👤 Aceva Arie Sadewa', 'Full-Stack & Mobile Developer — Klik untuk Tentang Saya');
    registerInteractiveObject(torso, 'about', '👤 Aceva Arie Sadewa', 'Full-Stack & Mobile Developer — Klik untuk Tentang Saya');
    createHotspotBadge(headMesh, '👤 TENTANG ACEVA', 'about', new THREE.Vector3(0, 0.65, 0));

    // Idle Animations: Breathing and Subtle Typing Movement
    const initialTorsoY = torso.position.y;
    const initialHeadY = headGroup.position.y;
    const initialLeftHandY = leftHand.position.y;
    const initialRightHandY = rightHand.position.y;

    animators.push((t) => {
        const breathe = Math.sin(t * 2.2) * 0.005;
        torso.position.y = initialTorsoY + breathe;
        headGroup.position.y = initialHeadY + breathe * 0.8;
        headGroup.rotation.y = Math.sin(t * 0.8) * 0.04;
        headGroup.rotation.x = Math.sin(t * 1.4) * 0.02;

        leftHand.position.y = initialLeftHandY + Math.sin(t * 14) * 0.003;
        rightHand.position.y = initialRightHandY + Math.cos(t * 12) * 0.003;
    });

    chairGroup.add(acevaGroup);
}

// ============================================================================
// TECH BOOKSHELF (INTERACTIVE: SKILLS)
// ============================================================================
function buildBookshelf() {
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(-4.0, 0, -1.2);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x2b1d14, roughness: 0.5 });
    const shelfH = 3.6;
    const shelfW = 2.4;
    const shelfD = 0.55;

    // Side Panels
    const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(shelfD, shelfH, 0.06), woodMat);
    sideLeft.position.set(0, shelfH / 2, -shelfW / 2);
    shelfGroup.add(sideLeft);

    const sideRight = new THREE.Mesh(new THREE.BoxGeometry(shelfD, shelfH, 0.06), woodMat);
    sideRight.position.set(0, shelfH / 2, shelfW / 2);
    shelfGroup.add(sideRight);

    // 5 Shelves
    const numShelves = 5;
    for (let i = 0; i < numShelves; i++) {
        const y = 0.2 + (i * (shelfH - 0.4)) / (numShelves - 1);
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(shelfD, 0.05, shelfW), woodMat);
        shelf.position.set(0, y, 0);
        shelf.castShadow = true;
        shelfGroup.add(shelf);

        // Populate Shelves with Colorful Books and Tech Props
        if (i === 1 || i === 2) {
            populateBooks(shelfGroup, y + 0.025, shelfW);
        } else if (i === 3) {
            // Potted plant on 3rd shelf
            buildSmallPlant(shelfGroup, 0, y + 0.025, -0.4);
            buildTechAward(shelfGroup, 0, y + 0.025, 0.4);
        } else if (i === 4) {
            // Top shelf decor
            buildSmallPlant(shelfGroup, 0, y + 0.025, 0.5);
        }
    }

    registerInteractiveObject(sideLeft, 'skills', '📚 Rak Buku & Gadget', 'Klik untuk melihat Keahlian Teknis');
    createHotspotBadge(sideLeft, '⚡ KEAHLIAN TEKNIS', 'skills', new THREE.Vector3(0, 2.3, 0));

    scene.add(shelfGroup);
}

function populateBooks(parent, shelfY, shelfWidth) {
    const bookColors = [0x3b82f6, 0xef4444, 0x10b981, 0xf59e0b, 0x8b5cf6, 0x06b6d4, 0xec4899];
    let zOffset = -shelfWidth / 2 + 0.2;

    for (let b = 0; b < 10; b++) {
        const bookW = 0.05 + Math.random() * 0.04;
        const bookH = 0.35 + Math.random() * 0.12;
        const bookD = 0.32;
        const col = bookColors[b % bookColors.length];

        const book = new THREE.Mesh(
            new THREE.BoxGeometry(bookD, bookH, bookW),
            new THREE.MeshStandardMaterial({ color: col, roughness: 0.3 })
        );
        book.position.set(0, shelfY + bookH / 2, zOffset + bookW / 2);
        book.castShadow = true;
        parent.add(book);
        zOffset += bookW + 0.02;
    }
}

function buildSmallPlant(parent, x, y, z) {
    const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.09, 0.18, 16),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
    );
    pot.position.set(x, y + 0.09, z);
    parent.add(pot);

    // Green Foliage Leaves
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 });
    for (let l = 0; l < 6; l++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), leafMat);
        leaf.scale.set(1.4, 0.4, 1.0);
        leaf.position.set(x + (Math.random() - 0.5) * 0.12, y + 0.22 + Math.random() * 0.08, z + (Math.random() - 0.5) * 0.12);
        parent.add(leaf);
    }
}

function buildTechAward(parent, x, y, z) {
    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.2 })
    );
    base.position.set(x, y + 0.02, z);
    parent.add(base);

    const prism = new THREE.Mesh(
        new THREE.ConeGeometry(0.08, 0.28, 4),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.1 })
    );
    prism.position.set(x, y + 0.18, z);
    parent.add(prism);
}

// ============================================================================
// WALL CORKBOARD & CLOCK (INTERACTIVE: EXPERIENCE)
// ============================================================================
function buildCorkboard() {
    const boardGroup = new THREE.Group();
    boardGroup.position.set(-1.8, 3.2, -4.45);

    // Frame
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x3d271d, roughness: 0.4 });
    const boardW = 2.4;
    const boardH = 1.4;

    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(boardW, boardH, 0.04), frameMat);
    boardGroup.add(boardFrame);

    // Cork Center
    const corkMat = new THREE.MeshStandardMaterial({
        map: createCorkTexture(),
        roughness: 0.9,
    });
    const cork = new THREE.Mesh(new THREE.PlaneGeometry(boardW - 0.12, boardH - 0.12), corkMat);
    cork.position.z = 0.022;
    boardGroup.add(cork);

    // Pinned Diploma / Certificate ("Global Institute - IPK 3.78")
    const certMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.3 });
    const cert = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.48), certMat);
    cert.position.set(-0.6, 0.2, 0.025);
    cert.rotation.z = -0.04;
    boardGroup.add(cert);

    // Gold Seal on Certificate
    const seal = new THREE.Mesh(
        new THREE.CircleGeometry(0.06, 16),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.2 })
    );
    seal.position.set(-0.45, 0.08, 0.027);
    boardGroup.add(seal);

    // Sticky Notes & Polaroid
    const noteColors = [0xfef08a, 0xbae6fd, 0xfbcfe8];
    const notesData = [
        { x: 0.3, y: 0.25, rot: 0.05, col: noteColors[0], label: 'BEM Chair' },
        { x: 0.65, y: -0.15, rot: -0.08, col: noteColors[1], label: 'MPM 2026' },
        { x: -0.35, y: -0.28, rot: 0.03, col: noteColors[2], label: 'Flutter App' },
    ];

    notesData.forEach(n => {
        const note = new THREE.Mesh(
            new THREE.PlaneGeometry(0.35, 0.35),
            new THREE.MeshStandardMaterial({ color: n.col, roughness: 0.6 })
        );
        note.position.set(n.x, n.y, 0.026);
        note.rotation.z = n.rot;
        boardGroup.add(note);

        // Push pin
        const pin = new THREE.Mesh(
            new THREE.SphereGeometry(0.02, 12, 12),
            new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.5 })
        );
        pin.position.set(n.x, n.y + 0.14, 0.038);
        boardGroup.add(pin);
    });

    registerInteractiveObject(cork, 'experience', '📋 Papan Riwayat & Pengalaman', 'Klik untuk Riwayat Pendidikan & Organisasi');
    createHotspotBadge(cork, '🎓 PENDIDIKAN & ORGANISASI', 'experience', new THREE.Vector3(0, 0.95, 0));

    // Wall Clock next to corkboard with Live Time!
    buildWallClock(boardGroup);

    scene.add(boardGroup);
}

function buildWallClock(parent) {
    const clockGroup = new THREE.Group();
    clockGroup.position.set(1.8, 0.4, 0);

    // Clock Rim
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 });
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 32), rimMat);
    rim.rotation.x = Math.PI / 2;
    clockGroup.add(rim);

    // Clock Face
    const faceMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), faceMat);
    face.position.z = 0.027;
    clockGroup.add(face);

    // Hands
    const handMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    clockMinuteHand = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.18, 0.01), handMat);
    clockMinuteHand.position.set(0, 0.08, 0.03);
    clockGroup.add(clockMinuteHand);

    const secMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    clockSecondHand = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.22, 0.01), secMat);
    clockSecondHand.position.set(0, 0.09, 0.032);
    clockGroup.add(clockSecondHand);

    parent.add(clockGroup);
}

// ============================================================================
// COZY BED & RELAX CORNER
// ============================================================================
function buildCozyBed() {
    const bedGroup = new THREE.Group();
    bedGroup.position.set(2.8, 0, 1.2);

    const textureLoader = new THREE.TextureLoader();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x181417, roughness: 0.45, metalness: 0.2 });
    const fabricMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 });

    // Manchester United Bed Duvet Texture
    const duvetTex = textureLoader.load('/images/manutd_bed.png');
    duvetTex.colorSpace = THREE.SRGBColorSpace;
    const blanketMat = new THREE.MeshStandardMaterial({
        map: duvetTex,
        roughness: 0.5,
        color: 0xffffff,
    });

    // Bed Frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.32, 3.2), woodMat);
    frame.position.y = 0.16;
    bedGroup.add(frame);

    // Headboard with Gold Trim
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 0.12), woodMat);
    headboard.position.set(0, 0.65, -1.55);
    bedGroup.add(headboard);

    const headTrim = new THREE.Mesh(
        new THREE.BoxGeometry(2.42, 0.04, 0.14),
        new THREE.MeshStandardMaterial({ color: 0xfbe122, metalness: 0.8, roughness: 0.2 })
    );
    headTrim.position.set(0, 1.3, -1.55);
    bedGroup.add(headTrim);

    // Red LED backlight behind headboard (MUFC Atmosphere)
    const headboardLed = new THREE.PointLight(0xda291c, 1.5, 3.5);
    headboardLed.position.set(0, 1.1, -1.45);
    bedGroup.add(headboardLed);

    // Mattress
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 3.0), fabricMat);
    mattress.position.y = 0.45;
    mattress.castShadow = true;
    bedGroup.add(mattress);

    // Duvet / Blanket with Manchester United Crest & Red Devils livery
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.14, 2.1), blanketMat);
    blanket.position.set(0, 0.63, 0.45);
    bedGroup.add(blanket);

    // Pillows (United Red & Crisp White)
    const redPillowMat = new THREE.MeshStandardMaterial({ color: 0xda291c, roughness: 0.8 });
    const whitePillowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });

    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.18, 0.45), redPillowMat);
    p1.position.set(-0.55, 0.68, -1.05);
    p1.rotation.x = 0.2;
    bedGroup.add(p1);

    const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.18, 0.45), whitePillowMat);
    p2.position.set(0.55, 0.68, -1.05);
    p2.rotation.x = 0.2;
    bedGroup.add(p2);

    // Small Gold Accent Cushion
    const goldCushion = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.16, 0.35),
        new THREE.MeshStandardMaterial({ color: 0xfbe122, roughness: 0.7 })
    );
    goldCushion.position.set(0, 0.72, -0.85);
    goldCushion.rotation.x = 0.25;
    bedGroup.add(goldCushion);

    // Bedside Nightstand
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), woodMat);
    stand.position.set(1.65, 0.35, -1.1);
    bedGroup.add(stand);

    // Bedside Lamp with Warm/Gold glow
    const lampBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.15, 0.25, 16),
        new THREE.MeshStandardMaterial({ color: 0x121214, metalness: 0.8, roughness: 0.2 })
    );
    lampBase.position.set(1.65, 0.82, -1.1);
    bedGroup.add(lampBase);

    const shade = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.24, 0.3, 16),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.6, emissive: 0xfbe122, emissiveIntensity: 0.4 })
    );
    shade.position.set(1.65, 1.1, -1.1);
    bedGroup.add(shade);

    scene.add(bedGroup);
}

// ============================================================================
// ROOM DOOR (INTERACTIVE: RESET CAMERA)
// ============================================================================
function buildDoor() {
    const doorGroup = new THREE.Group();
    doorGroup.position.set(-4.48, 0, 2.8);
    doorGroup.rotation.y = Math.PI / 2;

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x3d271d, roughness: 0.4 });

    // Door Frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.4, 0.12), frameMat);
    frame.position.y = 1.7;
    doorGroup.add(frame);

    // Door Panel
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.25, 0.08), doorMat);
    panel.position.set(0, 1.65, 0.01);
    doorGroup.add(panel);

    // Door Handle
    const handleMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.1 });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 12), handleMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(0.55, 1.5, 0.07);
    doorGroup.add(handle);

    // Welcome Sign
    const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.22, 0.02),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 })
    );
    sign.position.set(0, 2.2, 0.06);
    doorGroup.add(sign);

    registerInteractiveObject(panel, 'overview', '🚪 Pintu Kamar', 'Klik untuk Reset Tampilan Kamar 3D');
    createHotspotBadge(panel, '🚪 RESET KAMAR', 'overview', new THREE.Vector3(0, 2.8, 0));

    scene.add(doorGroup);
}

// ============================================================================
// DECORATIONS & INDOOR PLANTS
// ============================================================================
function buildDecorAndPlants() {
    // Large Corner Monstera Plant
    const plantGroup = new THREE.Group();
    plantGroup.position.set(-3.7, 0, -3.7);

    // Ceramic Planter Pot
    const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.32, 0.75, 24),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
    );
    pot.position.y = 0.375;
    pot.castShadow = true;
    plantGroup.add(pot);

    // Tall Plant Stems and Big Green Leaves
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4 });
    for (let i = 0; i < 9; i++) {
        const stemAngle = (i * Math.PI * 2) / 9;
        const stem = new THREE.Mesh(
            new THREE.CylinderGeometry(0.02, 0.03, 1.4, 8),
            leafMat
        );
        stem.position.set(Math.cos(stemAngle) * 0.15, 0.9, Math.sin(stemAngle) * 0.15);
        stem.rotation.z = (Math.random() - 0.5) * 0.6;
        stem.rotation.x = (Math.random() - 0.5) * 0.6;
        plantGroup.add(stem);

        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), leafMat);
        leaf.scale.set(1.4, 0.15, 0.85);
        leaf.position.set(Math.cos(stemAngle) * 0.5, 1.4 + Math.random() * 0.4, Math.sin(stemAngle) * 0.5);
        leaf.rotation.y = stemAngle;
        plantGroup.add(leaf);
    }
    scene.add(plantGroup);

    // Framed Code Poster on Wall ("Think Twice, Code Once")
    const posterCanvas = document.createElement('canvas');
    posterCanvas.width = 512;
    posterCanvas.height = 768;
    const pCtx = posterCanvas.getContext('2d');
    pCtx.fillStyle = '#0f172a';
    pCtx.fillRect(0, 0, 512, 768);

    // Cyan glowing frame
    pCtx.strokeStyle = '#38bdf8';
    pCtx.lineWidth = 14;
    pCtx.strokeRect(20, 20, 472, 728);

    pCtx.fillStyle = '#38bdf8';
    pCtx.font = 'bold 36px "Outfit", sans-serif';
    pCtx.textAlign = 'center';
    pCtx.fillText("THINK TWICE", 256, 320);

    pCtx.fillStyle = '#f8fafc';
    pCtx.font = 'bold 52px "Outfit", sans-serif';
    pCtx.fillText("CODE ONCE", 256, 390);

    pCtx.fillStyle = '#94a3b8';
    pCtx.font = '22px "JetBrains Mono", monospace';
    pCtx.fillText("// Laravel • Flutter", 256, 460);

    const posterTex = new THREE.CanvasTexture(posterCanvas);
    const poster = new THREE.Mesh(
        new THREE.PlaneGeometry(1.2, 1.8),
        new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.3 })
    );
    poster.position.set(-3.2, 2.8, -4.47);
    scene.add(poster);
}

// Ambient Floating Light Dust Particles
function setupAmbientParticles() {
    const pGeo = new THREE.BufferGeometry();
    const count = 75;
    const pos = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i += 3) {
        pos[i] = (Math.random() - 0.5) * 8;
        pos[i + 1] = Math.random() * 4.2;
        pos[i + 2] = (Math.random() - 0.5) * 8;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const pMat = new THREE.PointsMaterial({
        size: 0.04,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    });
    particlesMesh = new THREE.Points(pGeo, pMat);
    scene.add(particlesMesh);
}

// ============================================================================
// INTERACTIVE BADGES & RAYCASTING REGISTRATION
// ============================================================================
function registerInteractiveObject(mesh, category, title, hint) {
    mesh.userData = {
        isInteractive: true,
        category,
        title,
        hint,
        initialScale: mesh.scale.clone(),
    };
    interactiveObjects.push(mesh);
}

function createHotspotBadge(parentMesh, labelText, category, offset = new THREE.Vector3(0, 0.5, 0)) {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');

    // High-resolution, ultra-crisp glowing cyber badge
    ctx.clearRect(0, 0, 800, 200);

    // Glowing Manchester United Gold & Red cyber badge
    ctx.shadowColor = '#da291c';
    ctx.shadowBlur = 24;

    // Background gradient pill
    const grad = ctx.createLinearGradient(0, 0, 800, 200);
    grad.addColorStop(0, 'rgba(18, 12, 16, 0.96)');
    grad.addColorStop(0.5, 'rgba(28, 16, 22, 0.98)');
    grad.addColorStop(1, 'rgba(18, 12, 16, 0.96)');
    ctx.fillStyle = grad;

    ctx.strokeStyle = '#fbe122';
    ctx.lineWidth = 8;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(16, 16, 768, 168, 84);
    } else {
        ctx.rect(16, 16, 768, 168);
    }
    ctx.fill();
    ctx.stroke();

    // Inner subtle red border
    ctx.strokeStyle = '#da291c';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Left neon pulse dot (Gold)
    ctx.shadowColor = '#fbe122';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#fbe122';
    ctx.beginPath();
    ctx.arc(68, 100, 16, 0, Math.PI * 2);
    ctx.fill();

    // Bold, crisp typography with dark shadow for maximum legibility
    ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 48px "Outfit", "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, 420, 100);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    const spriteMat = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthTest: false,
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(1.5, 0.38, 1);
    sprite.position.copy(offset);
    sprite.userData = { isHotspot: true, category, baseOffset: offset.clone() };

    parentMesh.add(sprite);

    // Floating animation
    animators.push((t) => {
        sprite.position.y = sprite.userData.baseOffset.y + Math.sin(t * 2.5 + parentMesh.id) * 0.06;
        sprite.visible = state.showHotspots;
    });
}

// ============================================================================
// EVENT HANDLERS & RAYCASTING
// ============================================================================
function setupEvents() {
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onClick);

    // Touch support for Mobile
    window.addEventListener('touchstart', (e) => {
        if (e.touches.length > 0) {
            mouse.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
        }
    }, { passive: true });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Update floating HUD tooltip position
    const tooltip = document.getElementById('hover-tooltip');
    if (tooltip) {
        tooltip.style.left = `${event.clientX}px`;
        tooltip.style.top = `${event.clientY}px`;
    }
}

function onClick(event) {
    // Only raycast if clicking inside canvas and not clicking a modal/dock
    if (event.target.closest('.modal-container') || event.target.closest('.bottom-dock') || event.target.closest('.top-header')) {
        return;
    }

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(interactiveObjects, true);

    if (intersects.length > 0) {
        let obj = intersects[0].object;
        while (obj && !obj.userData.category && obj.parent) {
            obj = obj.parent;
        }

        if (obj && obj.userData.category) {
            playSound('click');
            focusOnCategory(obj.userData.category);
        }
    }
}

// Smooth Camera Glide / Lerp to Target Category
export function focusOnCategory(category) {
    const preset = CAMERA_PRESETS[category] || CAMERA_PRESETS.overview;
    state.currentFocus = category;

    transitionState = {
        startPos: camera.position.clone(),
        endPos: preset.pos.clone(),
        startTarget: controls.target.clone(),
        endTarget: preset.target.clone(),
        progress: 0,
        duration: preset.duration,
        category: category
    };

    playSound('whoosh');

    // If not overview, open the corresponding modal after a slight delay
    if (category !== 'overview') {
        setTimeout(() => {
            if (window.openPortfolioModal) {
                window.openPortfolioModal(category);
            }
        }, 700);
    } else {
        if (window.closePortfolioModal) {
            window.closePortfolioModal();
        }
    }

    // Highlight dock item
    document.querySelectorAll('.dock-item').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.target === category);
    });
}

// ============================================================================
// ANIMATION LOOP
// ============================================================================
function animate() {
    requestAnimationFrame(animate);

    const time = performance.now() * 0.001;

    // 1. Controls Update
    controls.update();

    // 2. Camera Smooth Transition Animation
    if (transitionState) {
        transitionState.progress += 0.02 / transitionState.duration;
        if (transitionState.progress >= 1) {
            transitionState.progress = 1;
            camera.position.copy(transitionState.endPos);
            controls.target.copy(transitionState.endTarget);
            transitionState = null;
        } else {
            // Cubic Ease-Out
            const t = 1 - Math.pow(1 - transitionState.progress, 3);
            camera.position.lerpVectors(transitionState.startPos, transitionState.endPos, t);
            controls.target.lerpVectors(transitionState.startTarget, transitionState.endTarget, t);
        }
    }

    // 3. Update Clock Hands (Real-time!)
    if (clockSecondHand && clockMinuteHand) {
        const now = new Date();
        const secs = now.getSeconds() + now.getMilliseconds() / 1000;
        const mins = now.getMinutes() + secs / 60;
        clockSecondHand.rotation.z = -secs * (Math.PI / 30);
        clockMinuteHand.rotation.z = -mins * (Math.PI / 30);
    }

    // 4. Update Dust Particles
    if (particlesMesh) {
        particlesMesh.rotation.y = time * 0.02;
    }

    // 5. Run Custom Animators (e.g. Floating Hotspots)
    animators.forEach(fn => fn(time));

    // 6. Raycast Hover Detection
    if (!transitionState) {
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(interactiveObjects, true);

        const tooltip = document.getElementById('hover-tooltip');
        const tooltipTitle = document.getElementById('tooltip-title');
        const tooltipHint = document.getElementById('tooltip-hint');

        if (intersects.length > 0) {
            let hit = intersects[0].object;
            while (hit && !hit.userData.title && hit.parent) {
                hit = hit.parent;
            }

            if (hit && hit.userData.title) {
                document.body.style.cursor = 'pointer';

                if (state.hoveredObject !== hit) {
                    if (state.hoveredObject) {
                        state.hoveredObject.scale.copy(state.hoveredObject.userData.initialScale);
                    }
                    state.hoveredObject = hit;
                    playSound('hover');
                    hit.scale.multiplyScalar(1.03);
                }

                if (tooltip && tooltipTitle && tooltipHint) {
                    tooltipTitle.textContent = hit.userData.title;
                    tooltipHint.textContent = hit.userData.hint;
                    tooltip.classList.add('visible');
                }
            }
        } else {
            document.body.style.cursor = 'default';
            if (state.hoveredObject) {
                state.hoveredObject.scale.copy(state.hoveredObject.userData.initialScale);
                state.hoveredObject = null;
            }
            if (tooltip) tooltip.classList.remove('visible');
        }
    }

    // 7. Render Scene
    renderer.render(scene, camera);
}
