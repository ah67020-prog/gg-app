import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Globe,
  MessageCircle,
  Package,
  ShieldCheck,
  Sprout,
  Ship,
} from 'lucide-react';
import { BRANCHES, buildWhatsAppUrl, type Lang, type PageId } from '../data/catalog.ts';

interface ExportProcess3DProps {
  lang: Lang;
  onNavigate: (page: PageId) => void;
}

interface ExportStepSpec {
  id: number;
  icon: typeof Sprout;
  shortEn: string;
  shortUr: string;
  titleEn: string;
  titleUr: string;
  descEn: string;
  descUr: string;
  camPos: [number, number, number];
  target: [number, number, number];
}

const EXPORT_STEPS: ExportStepSpec[] = [
  {
    id: 0,
    icon: Globe,
    shortEn: 'Full View',
    shortUr: 'مکمل منظر',
    titleEn: 'Easy 4-Step Export Process',
    titleUr: 'آسان 4 مراحل والا ایکسپورٹ طریقہ کار',
    descEn:
      'From Punjab & Sindh farms to 40ft container loading and global sea shipping — we handle harvesting, low-moisture drying, packing, and EX-FARM / CNF dispatch.',
    descUr:
      'پنجاب اور سندھ کے فارمز سے لے کر 40 فٹ کنٹینر لوڈنگ اور بحری شپنگ تک — کٹائی، خشک کرنا، پیکنگ اور EX-FARM / CNF ڈلیوری کی مکمل سہولت۔',
    camPos: [0, 6.2, 13.8],
    target: [0, 0.9, 0],
  },
  {
    id: 1,
    icon: Sprout,
    shortEn: '1. Harvest',
    shortUr: '1۔ کٹائی',
    titleEn: 'Step 1: Sun-Cured Harvest & Selection',
    titleUr: 'مرحلہ 1: کٹائی اور خشک معیار',
    descEn:
      'Selected Rhodes Grass (900+ acres Punjab, 400+ acres Mirpur Khas) sun-cured below 12% moisture, plus fresh Corn Silage harvested at peak starch.',
    descUr:
      'سنٹرل پنجاب (900+ ایکڑ) اور میرپور خاص (400+ ایکڑ) کا روڈس گراس 12% سے کم نمی تک خشک اور بہترین کارن سائیلیج کی کٹائی۔',
    camPos: [-5.6, 3.6, 6.6],
    target: [-5.4, 0.7, 0],
  },
  {
    id: 2,
    icon: Package,
    shortEn: '2. Packing',
    shortUr: '2۔ پیکنگ',
    titleEn: 'Step 2: Compression & Airtight Packing',
    titleUr: 'مرحلہ 2: کمپریشن اور ایئر ٹائٹ پیکنگ',
    descEn:
      'Rhodes Grass pressed into 20–500 kg custom export bales (80 kg local standard). Corn Silage sealed in best airtight UV-protected bundles & Bori.',
    descUr:
      'روڈس گراس 20 تا 500 کلو کسٹم بیلز میں اور کارن سائیلیج ہوا بند بہترین پیکیجنگ (60/80/90 کلو بنڈل اور بوری) میں۔',
    camPos: [-1.8, 3.5, 6.5],
    target: [-1.8, 1.0, 0],
  },
  {
    id: 3,
    icon: ShieldCheck,
    shortEn: '3. Container',
    shortUr: '3۔ کنٹینر',
    titleEn: 'Step 3: Quality Check & 40ft Container Load',
    titleUr: 'مرحلہ 3: کوالٹی چیک اور کنٹینر لوڈنگ',
    descEn:
      'Moisture & quality verified before high-density loading of 06 MT to 18 MT per 40ft container right from our Karachi dispatch operations.',
    descUr:
      'نمی اور کوالٹی چیک کے بعد کراچی سے 40 فٹ کنٹینر میں 06 سے 18 ٹن ہائی ڈینسٹی محفوظ لوڈنگ۔',
    camPos: [2.0, 3.5, 6.6],
    target: [1.8, 1.05, 0],
  },
  {
    id: 4,
    icon: Ship,
    shortEn: '4. Shipping',
    shortUr: '4۔ شپنگ',
    titleEn: 'Step 4: EX-FARM & CNF Global Dispatch',
    titleUr: 'مرحلہ 4: EX-FARM اور CNF ترسیل',
    descEn:
      'Smooth documentation and port dispatch on EX-FARM or CNF terms for buyers across the Gulf, Middle East, and worldwide markets.',
    descUr:
      'آسان دستاویزات کے ساتھ خلیجی ممالک، مشرق وسطیٰ اور دنیا بھر کے لیے EX-FARM اور CNF شرائط پر ترسیل۔',
    camPos: [6.4, 3.8, 6.9],
    target: [5.4, 0.85, 0],
  },
];

// Pre-allocated helpers to prevent GC inside animation loop
const _goalPos = new THREE.Vector3();
const _goalTarget = new THREE.Vector3();
const _cargoPoint = new THREE.Vector3();
const _cargoTangent = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _bladeColor = new THREE.Color();

function createLabelTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  fgHex: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    ctx.fillStyle = accentHex;
    ctx.fillRect(26, 26, 18, canvas.height - 52);

    ctx.fillStyle = fgHex;
    ctx.font = 'bold 54px Outfit, Plus Jakarta Sans, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, 66, 78);

    ctx.fillStyle = accentHex;
    ctx.font = '600 32px Plus Jakarta Sans, sans-serif';
    ctx.fillText(subtitle, 66, 134);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGroundTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d9ecd0';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(20, 116, 37, 0.08)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createShadowDiscTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(11, 58, 21, 0.42)');
    grad.addColorStop(0.6, 'rgba(11, 58, 21, 0.14)');
    grad.addColorStop(1, 'rgba(11, 58, 21, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function ExportProcess3D({ lang, onNavigate }: ExportProcess3DProps) {
  const isUr = lang === 'ur';
  const ArrowIcon = isUr ? ArrowLeft : ArrowRight;
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [controlsOpen, setControlsOpen] = useState<boolean>(true);
  const desiredStepRef = useRef<number>(0);
  const transitionActiveRef = useRef<boolean>(false);

  const selectStep = (stepId: number) => {
    setActiveStep(stepId);
    desiredStepRef.current = stepId;
    transitionActiveRef.current = true;
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(300, mount.clientWidth);
    const height = Math.max(300, mount.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#e8f4e2');
    scene.fog = new THREE.Fog('#e8f4e2', 18, 36);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    camera.position.set(...EXPORT_STEPS[0].camPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Studio environment map for crisp metallic reflections on containers, press & ship
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // OrbitControls with damping (disabled on software WebGL per directive)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 20;
    controls.minPolarAngle = 0.28;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.target.set(...EXPORT_STEPS[0].target);
    controls.update();

    const onControlStart = () => {
      transitionActiveRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    // 3-point warm/cool lighting rig
    const hemi = new THREE.HemisphereLight('#f2fbff', '#547d43', 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff2cc', 2.0);
    keyLight.position.set(6, 11, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 30;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#bfe8ff', 0.9);
    rimLight.position.set(-8, 6, -6);
    scene.add(rimLight);

    // Disposables registry
    const textures: THREE.Texture[] = [envTex];
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    // Extended landscape ground plane (never floats in void)
    const groundTex = trackTex(createGroundTexture(maxAniso));
    const ground = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(60, 44)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: groundTex,
          roughness: 0.92,
          metalness: 0.0,
        })
      )
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    // Shared soft contact shadow disc
    const shadowDiscTex = trackTex(createShadowDiscTexture());
    const addContactShadow = (x: number, z: number, sx: number, sz: number) => {
      const mesh = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(sx, sz)),
        trackMat(
          new THREE.MeshBasicMaterial({
            map: shadowDiscTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.85,
          })
        )
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, 0.015, z);
      scene.add(mesh);
    };

    // Shared materials with varied roughness/metalness
    const matDarkGreen = trackMat(new THREE.MeshStandardMaterial({ color: '#0e521b', roughness: 0.42, metalness: 0.18 }));
    const matBrightGreen = trackMat(new THREE.MeshStandardMaterial({ color: '#1b8a2f', roughness: 0.36, metalness: 0.22 }));
    const matGold = trackMat(new THREE.MeshStandardMaterial({ color: '#f4c41f', roughness: 0.28, metalness: 0.65 }));
    const matSteel = trackMat(new THREE.MeshStandardMaterial({ color: '#c9d4d0', roughness: 0.26, metalness: 0.82 }));
    const matDarkSteel = trackMat(new THREE.MeshStandardMaterial({ color: '#394640', roughness: 0.45, metalness: 0.72 }));
    const matHay = trackMat(new THREE.MeshStandardMaterial({ color: '#c8b454', roughness: 0.9, metalness: 0.0 }));
    const matHayWrap = trackMat(new THREE.MeshStandardMaterial({ color: '#5fa845', roughness: 0.62, metalness: 0.05 }));
    const matWood = trackMat(new THREE.MeshStandardMaterial({ color: '#a37544', roughness: 0.86, metalness: 0.0 }));
    const matSoil = trackMat(new THREE.MeshStandardMaterial({ color: '#614830', roughness: 0.95, metalness: 0.0 }));
    const matConcrete = trackMat(new THREE.MeshStandardMaterial({ color: '#cfd9d2', roughness: 0.85, metalness: 0.02 }));
    const matWater = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: '#1b7da1',
        roughness: 0.16,
        metalness: 0.08,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
      })
    );
    const matShipHull = trackMat(new THREE.MeshStandardMaterial({ color: '#12384a', roughness: 0.45, metalness: 0.32 }));
    const matShipStripe = trackMat(new THREE.MeshStandardMaterial({ color: '#b83c2f', roughness: 0.55, metalness: 0.12 }));
    const matWhite = trackMat(new THREE.MeshStandardMaterial({ color: '#f4f8f3', roughness: 0.48, metalness: 0.1 }));

    // Helper: sleek station platform base
    const createPad = (x: number, w: number, d: number, labelTitle: string, labelSub: string) => {
      const group = new THREE.Group();
      group.position.set(x, 0, 0);

      const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.14, d)), matConcrete);
      base.position.y = 0.07;
      base.receiveShadow = true;
      base.castShadow = true;
      group.add(base);

      const trim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.08, 0.05, d + 0.08)), matDarkGreen);
      trim.position.y = 0.025;
      group.add(trim);

      const signTex = trackTex(createLabelTexture(labelTitle, labelSub, '#0e521b', '#ffffff', '#ffe05a', maxAniso));
      const signFace = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(2.1, 0.78)),
        trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4, metalness: 0.08 }))
      );
      signFace.position.set(0, 0.54, d / 2 + 0.36);
      signFace.rotation.x = -0.35;
      group.add(signFace);

      const signBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.16, 0.84, 0.06)), matDarkSteel);
      signBack.position.set(0, 0.528, d / 2 + 0.328);
      signBack.rotation.x = -0.35;
      signBack.castShadow = true;
      group.add(signBack);

      const post = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.045, 0.5, 10)), matSteel);
      post.position.set(0, 0.25, d / 2 + 0.22);
      group.add(post);

      addContactShadow(x, 0, w + 1.0, d + 1.1);
      scene.add(group);
      return group;
    };

    // ====================================================
    // STEP 1: FARM & HARVEST (x = -5.4)
    // ====================================================
    const step1 = createPad(-5.4, 2.75, 2.75, '01 · HARVEST', 'Rhodes & Corn');

    const fieldSoil = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.14, 1.85)), matSoil);
    fieldSoil.position.set(-0.48, 0.21, -0.15);
    fieldSoil.receiveShadow = true;
    step1.add(fieldSoil);

    // Instanced swaying grass crop stalks (72 stalks)
    const stalkGeo = trackGeo(new THREE.ConeGeometry(0.045, 0.56, 5));
    stalkGeo.translate(0, 0.28, 0);
    const stalkMat = trackMat(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72, metalness: 0.0 }));
    const stalks = new THREE.InstancedMesh(stalkGeo, stalkMat, 72);
    stalks.castShadow = true;
    let idx = 0;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 12; c++) {
        const px = -1.08 + r * 0.24 + (Math.sin(r * 7 + c * 3) * 0.03);
        const pz = -0.95 + c * 0.155;
        const sc = 0.85 + ((r + c * 5) % 4) * 0.1;
        _dummy.position.set(px, 0.27, pz);
        _dummy.rotation.set(Math.sin(c) * 0.07, (r * c) % 3, Math.cos(r) * 0.06);
        _dummy.scale.set(1, sc, 1);
        _dummy.updateMatrix();
        stalks.setMatrixAt(idx, _dummy.matrix);
        _bladeColor.setHSL(0.31 + ((r + c) % 3) * 0.015, 0.65, 0.34 + ((r * 2 + c) % 4) * 0.035);
        stalks.setColorAt(idx, _bladeColor);
        idx++;
      }
    }
    stalks.instanceMatrix.needsUpdate = true;
    if (stalks.instanceColor) stalks.instanceColor.needsUpdate = true;
    stalks.computeBoundingSphere();
    step1.add(stalks);

    // Harvested hay bale stack
    const baleGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.34, 0.44));
    const strapGeo = trackGeo(new THREE.BoxGeometry(0.7, 0.355, 0.04));
    for (let i = 0; i < 2; i++) {
      const bale = new THREE.Mesh(baleGeo, matHay);
      bale.position.set(0.76, 0.31 + i * 0.35, -0.35);
      bale.rotation.y = i === 0 ? 0.06 : -0.08;
      bale.castShadow = true;
      bale.receiveShadow = true;
      step1.add(bale);
      const strap = new THREE.Mesh(strapGeo, matGold);
      strap.position.copy(bale.position);
      strap.rotation.copy(bale.rotation);
      step1.add(strap);
    }

    // Wrapped Corn Silage roll
    const silageRoll = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.68, 18)), matHayWrap);
    silageRoll.rotation.z = Math.PI / 2;
    silageRoll.position.set(0.76, 0.42, 0.45);
    silageRoll.castShadow = true;
    step1.add(silageRoll);

    // ====================================================
    // STEP 2: COMPRESSION & PACKING (x = -1.8)
    // ====================================================
    const step2 = createPad(-1.8, 2.75, 2.75, '02 · PACKING', '20–500 kg Bales');

    // Industrial Hydraulic Baling Press (multi-part group)
    const pressGroup = new THREE.Group();
    pressGroup.position.set(-0.28, 0.14, -0.15);

    const pressDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.45, 0.22, 1.2)), matDarkSteel);
    pressDeck.position.y = 0.11;
    pressDeck.castShadow = true;
    pressGroup.add(pressDeck);

    const pillarPositions: Array<[number, number]> = [
      [-0.58, -0.46],
      [0.58, -0.46],
      [-0.58, 0.46],
      [0.58, 0.46],
    ];
    for (const [px, pz] of pillarPositions) {
      const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 1.55, 0.14)), matDarkGreen);
      pillar.position.set(px, 0.96, pz);
      pillar.castShadow = true;
      pressGroup.add(pillar);
    }

    const crown = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.38, 0.26, 1.12)), matBrightGreen);
    crown.position.y = 1.82;
    crown.castShadow = true;
    pressGroup.add(crown);

    const crownTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.42, 0.06, 1.16)), matGold);
    crownTrim.position.y = 1.97;
    pressGroup.add(crownTrim);

    // Animated hydraulic ram plate
    const ramGroup = new THREE.Group();
    const ramShaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 14)), matSteel);
    ramShaft.position.y = 0.45;
    ramGroup.add(ramShaft);
    const ramPlate = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.12, 0.78)), matGold);
    ramPlate.position.y = 0.0;
    ramPlate.castShadow = true;
    ramGroup.add(ramPlate);
    ramGroup.position.set(0, 1.25, 0);
    pressGroup.add(ramGroup);

    // Bale inside press
    const pressBale = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.84, 0.46, 0.62)), matHay);
    pressBale.position.y = 0.45;
    pressBale.castShadow = true;
    pressGroup.add(pressBale);

    step2.add(pressGroup);

    // Export pallet with stacked bales & wrapped silage
    const pallet = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.92, 0.1, 1.1)), matWood);
    pallet.position.set(0.8, 0.19, 0.2);
    pallet.castShadow = true;
    pallet.receiveShadow = true;
    step2.add(pallet);

    for (let layer = 0; layer < 2; layer++) {
      const b = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.74, 0.34, 0.5)), matHay);
      b.position.set(0.8, 0.41 + layer * 0.36, -0.05);
      b.castShadow = true;
      step2.add(b);
      const band = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.355, 0.04)), matDarkGreen);
      band.position.copy(b.position);
      step2.add(band);

      const s = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.32, 0.44)), matHayWrap);
      s.position.set(0.8, 0.4 + layer * 0.34, 0.46);
      s.castShadow = true;
      step2.add(s);
    }

    // ====================================================
    // STEP 3: QUALITY CHECK & 40FT CONTAINER (x = +1.8)
    // ====================================================
    const step3 = createPad(1.8, 2.9, 2.75, '03 · CONTAINER', '06–18 MT / 40ft');

    const containerGroup = new THREE.Group();
    containerGroup.position.set(0, 0.14, -0.2);

    const containerTex = trackTex(
      createLabelTexture('A-H EXPORT', '40ft Container', '#0e521b', '#ffffff', '#ffe05a', maxAniso)
    );
    const contBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.3, 1.05, 1.06)),
      trackMat(new THREE.MeshStandardMaterial({ color: '#147425', roughness: 0.42, metalness: 0.38 }))
    );
    contBody.position.y = 0.58;
    contBody.castShadow = true;
    contBody.receiveShadow = true;
    containerGroup.add(contBody);

    // Side logo panel (polygonOffset prevents Z-fighting)
    const sideDecal = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.75, 0.65)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: containerTex,
          roughness: 0.4,
          metalness: 0.1,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      )
    );
    sideDecal.position.set(0, 0.6, 0.535);
    containerGroup.add(sideDecal);

    // Corrugated steel vertical ribs along top & bottom edges
    for (let i = -4; i <= 4; i++) {
      const rib = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.05, 1.07, 1.09)), matDarkGreen);
      rib.position.set(i * 0.24, 0.58, 0);
      if (Math.abs(i) === 4) containerGroup.add(rib);
    }
    const contRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.34, 0.06, 1.1)), matGold);
    contRoof.position.y = 1.12;
    containerGroup.add(contRoof);

    // Chassis wheels under container
    const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 14));
    wheelGeo.rotateX(Math.PI / 2);
    for (const [wx, wz] of [
      [-0.78, -0.52],
      [-0.78, 0.52],
      [0.78, -0.52],
      [0.78, 0.52],
    ] as Array<[number, number]>) {
      const w = new THREE.Mesh(wheelGeo, matDarkSteel);
      w.position.set(wx, 0.14, wz);
      w.castShadow = true;
      containerGroup.add(w);
    }

    // Steel locking door rods on right end
    for (const rz of [-0.26, 0.26]) {
      const rod = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.92, 8)), matSteel);
      rod.position.set(1.165, 0.58, rz);
      containerGroup.add(rod);
    }

    step3.add(containerGroup);

    // Loading ramp & check-mark beacon pylon
    const ramp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 0.12, 0.72)), matSteel);
    ramp.position.set(-1.12, 0.22, 0.78);
    ramp.rotation.z = 0.24;
    step3.add(ramp);

    // ====================================================
    // STEP 4: GLOBAL SHIPPING (x = +5.4)
    // ====================================================
    const step4 = createPad(5.4, 2.95, 2.75, '04 · SHIPPING', 'EX-FARM & CNF');

    const waterBasin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.16, 2.2)), matWater);
    waterBasin.position.set(0, 0.18, -0.05);
    waterBasin.receiveShadow = true;
    step4.add(waterBasin);

    // Multi-part Container Ship floating gently
    const shipGroup = new THREE.Group();
    shipGroup.position.set(0, 0.3, -0.08);

    const hull = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.15, 0.34, 0.92)), matShipHull);
    hull.position.y = 0.18;
    hull.castShadow = true;
    shipGroup.add(hull);

    const bow = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.64, 0.65, 4)), matShipHull);
    bow.rotation.y = Math.PI / 4;
    bow.rotation.z = -Math.PI / 2;
    bow.scale.set(0.55, 1, 1);
    bow.position.set(1.3, 0.18, 0);
    bow.castShadow = true;
    shipGroup.add(bow);

    const bootStripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.18, 0.08, 0.95)), matShipStripe);
    bootStripe.position.y = 0.04;
    shipGroup.add(bootStripe);

    // White bridge superstructure + funnel
    const bridge = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.62, 0.72)), matWhite);
    bridge.position.set(-0.72, 0.65, 0);
    bridge.castShadow = true;
    shipGroup.add(bridge);

    const bridgeVisor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.49, 0.09, 0.76)), matDarkSteel);
    bridgeVisor.position.set(-0.7, 0.84, 0);
    shipGroup.add(bridgeVisor);

    const funnel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 0.32, 12)), matDarkGreen);
    funnel.position.set(-0.84, 1.08, 0);
    shipGroup.add(funnel);
    const funnelGold = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.084, 0.088, 0.07, 12)), matGold);
    funnelGold.position.set(-0.84, 1.15, 0);
    shipGroup.add(funnelGold);

    // Stacked containers on ship deck
    const deckColors = [matBrightGreen, matGold, matDarkGreen];
    for (let r = 0; r < 2; r++) {
      for (let h = 0; h < 2; h++) {
        const c = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.62, 0.25, 0.36)),
          deckColors[(r + h) % deckColors.length]
        );
        c.position.set(-0.08 + r * 0.68, 0.48 + h * 0.27, -0.19);
        c.castShadow = true;
        shipGroup.add(c);

        const c2 = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.62, 0.25, 0.36)),
          deckColors[(r + h + 1) % deckColors.length]
        );
        c2.position.set(-0.08 + r * 0.68, 0.48 + h * 0.27, 0.19);
        c2.castShadow = true;
        shipGroup.add(c2);
      }
    }

    step4.add(shipGroup);

    // ====================================================
    // FLOW PATHWAY + MOVING CARGO BALE (connects steps 1→4)
    // ====================================================
    const flowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.55, 0.42, 0.72),
      new THREE.Vector3(-3.6, 0.92, 0.92),
      new THREE.Vector3(-1.8, 0.62, 1.02),
      new THREE.Vector3(0.0, 1.05, 0.95),
      new THREE.Vector3(1.8, 0.68, 0.98),
      new THREE.Vector3(3.6, 1.08, 0.92),
      new THREE.Vector3(5.35, 0.88, 0.78),
    ]);

    const routeTube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(flowCurve, 64, 0.045, 8, false)),
      matBrightGreen
    );
    scene.add(routeTube);

    // Gold route guide beads moving smoothly along pipeline
    const beadCount = 12;
    const beads: THREE.Mesh[] = [];
    const beadGeo = trackGeo(new THREE.SphereGeometry(0.075, 10, 10));
    for (let i = 0; i < beadCount; i++) {
      const bead = new THREE.Mesh(beadGeo, matGold);
      scene.add(bead);
      beads.push(bead);
    }

    // Traveling miniature export bale symbolizing easy flow
    const traveler = new THREE.Group();
    const trBale = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.2, 0.24)), matHay);
    trBale.castShadow = true;
    traveler.add(trBale);
    const trStrap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.33, 0.21, 0.035)), matDarkGreen);
    traveler.add(trStrap);
    scene.add(traveler);

    // Pre-compile shaders on real GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += delta;

      // Smooth hydraulic baling press cycle
      const pressCycle = Math.sin(elapsed * 2.0) * 0.5 + 0.5;
      ramGroup.position.y = 1.05 + pressCycle * 0.36;
      pressBale.scale.y = 0.78 + pressCycle * 0.28;
      pressBale.position.y = 0.22 + (pressBale.scale.y * 0.46) / 2;

      // Gentle cargo ship ocean bob
      shipGroup.position.y = 0.3 + Math.sin(elapsed * 1.4) * 0.04;
      shipGroup.rotation.z = Math.sin(elapsed * 1.1) * 0.025;
      shipGroup.rotation.x = Math.cos(elapsed * 0.9) * 0.015;

      // Move gold progress beads & mini export bale along flow curve
      for (let i = 0; i < beads.length; i++) {
        const t = (i / beads.length + elapsed * 0.1) % 1;
        flowCurve.getPointAt(t, _cargoPoint);
        beads[i].position.copy(_cargoPoint);
      }
      const baleT = (elapsed * 0.14) % 1;
      flowCurve.getPointAt(baleT, _cargoPoint);
      flowCurve.getTangentAt(baleT, _cargoTangent);
      traveler.position.set(_cargoPoint.x, _cargoPoint.y + 0.16, _cargoPoint.z);
      traveler.rotation.y = -Math.atan2(_cargoTangent.z, _cargoTangent.x);

      // Exponentially damped camera transition to active step
      if (transitionActiveRef.current) {
        const step = EXPORT_STEPS[desiredStepRef.current] || EXPORT_STEPS[0];
        _goalPos.set(...step.camPos);
        _goalTarget.set(...step.target);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _goalPos.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _goalPos.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _goalPos.z, 4.5, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _goalTarget.x, 5.2, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _goalTarget.y, 5.2, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _goalTarget.z, 5.2, delta);

        if (
          camera.position.distanceTo(_goalPos) < 0.03 &&
          controls.target.distanceTo(_goalTarget) < 0.02
        ) {
          transitionActiveRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !mount) return;
      const w = Math.max(300, mount.clientWidth);
      const h = Math.max(300, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    });
    resizeObserver.observe(mount);

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentStep = EXPORT_STEPS[activeStep] || EXPORT_STEPS[0];

  return (
    <div className="card-3d rounded-3xl overflow-hidden bg-white">
      {/* Clean top bar header above 3D viewport (never overlaps canvas center) */}
      <div className="p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#e4f1dc]">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#147425]">
            {isUr
              ? '3D انٹرایکٹو ایکسپورٹ ماڈل · EX-FARM & CNF'
              : 'Interactive 3D Export Flow · EX-FARM & CNF'}
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0b3a15]">
            {isUr ? 'آسان 4 مراحل والا ایکسپورٹ طریقہ کار' : 'Easy 4-Step Export Process'}
          </h2>
          <p className="text-sm text-[#436449] max-w-2xl">
            {isUr
              ? 'روڈس گراس اور کارن سائیلیج کی کٹائی سے لے کر 40 فٹ کنٹینر اور بحری شپنگ تک کا آسان عمل۔ 3D ماڈل کو گھما کر دیکھیں یا مرحلہ منتخب کریں۔'
              : 'Drag to rotate the 3D scene or click any step below to see how simple it is to export Rhodes Grass Hay & Corn Silage from Pakistan.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('export')}
            className="btn-3d-gold min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isUr ? 'مکمل ایکسپورٹ پیج' : 'Explore Export Page'}</span>
            <ArrowIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
          <a
            href={buildWhatsAppUrl(
              BRANCHES[0].whatsappDigits,
              isUr
                ? 'السلام علیکم، مجھے روڈس گراس اور کارن سائیلیج کے آسان ایکسپورٹ طریقہ کار اور ریٹس کی تفصیل چاہئے۔'
                : 'Assalam-o-Alaikum, I would like details on your 4-step export process and EX-FARM / CNF rates for Rhodes Grass & Corn Silage.'
            )}
            target="_blank"
            rel="noreferrer"
            className="btn-3d-green min-h-[42px] px-4 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isUr ? 'ریٹ پوچھیں' : 'Export Quote'}</span>
          </a>
        </div>
      </div>

      {/* Dedicated WebGL 3D Viewport — zero left/right overlays, single collapsible bottom dock */}
      <div className="relative h-[380px] sm:h-[440px] lg:h-[490px] w-full bg-[#e8f4e2] overflow-hidden">
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Unified Collapsible Bottom Control Dock (solid rgba surface, no backdrop-filter over WebGL) */}
        <div
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[min(92vw,760px)] flex flex-col items-center pointer-events-none"
        >
          <button
            type="button"
            onClick={() => setControlsOpen((prev) => !prev)}
            className="pointer-events-auto mb-1 px-3 py-1 rounded-t-xl bg-[#0e521b] text-[#ffe05a] text-[11px] font-bold inline-flex items-center gap-1 shadow-md cursor-pointer"
          >
            {controlsOpen ? (
              <>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isUr ? 'بٹن چھپائیں' : 'Hide Steps'}</span>
              </>
            ) : (
              <>
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isUr ? 'مراحل دکھائیں' : 'Show Steps'}</span>
              </>
            )}
          </button>

          {controlsOpen && (
            <div
              className="pointer-events-auto w-full rounded-2xl border border-[#c8e3b8] px-2.5 py-2 shadow-lg flex items-center justify-start sm:justify-center gap-1.5 overflow-x-auto"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.94)' }}
            >
              {EXPORT_STEPS.map(({ id, icon: Icon, shortEn, shortUr }) => {
                const isActive = activeStep === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => selectStep(id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#0e521b] text-[#ffe05a]'
                        : 'bg-[#ebf7e4] text-[#0b3a15] hover:bg-[#d8eccd]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{isUr ? shortUr : shortEn}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Active step detail strip directly underneath the 3D scene */}
      <div className="p-5 sm:p-6 bg-[#f6fbf3] border-t border-[#e0efd7] grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-8 space-y-1">
          <h3 className="text-base sm:text-lg font-extrabold text-[#0b3a15]">
            {isUr ? currentStep.titleUr : currentStep.titleEn}
          </h3>
          <p className="text-sm text-[#395b40] leading-relaxed">
            {isUr ? currentStep.descUr : currentStep.descEn}
          </p>
        </div>

        <div className="lg:col-span-4 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-white border border-[#d8eccf] p-2.5">
            <p className="font-bold text-[#147425]">Rhodes Grass</p>
            <p className="text-[#4b6a51] font-mono tabular-nums">1,500 MT/mo · &lt;12%</p>
          </div>
          <div className="rounded-xl bg-white border border-[#d8eccf] p-2.5">
            <p className="font-bold text-[#147425]">Corn Silage</p>
            <p className="text-[#4b6a51] font-mono tabular-nums">A-Quality · Airtight</p>
          </div>
        </div>
      </div>
    </div>
  );
}
