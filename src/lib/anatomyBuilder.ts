import * as THREE from 'three';
import type { AnatomyBuilderKey, AnatomyLayerId } from '../shared/anatomyData.ts';

export interface BloodFlowTrack {
  curve: THREE.CatmullRomCurve3;
  color: number;
  particles: THREE.Mesh[];
  offsets: number[];
  speed: number;
}

export interface BuiltAnatomyModel {
  group: THREE.Group;
  layerGroups: Record<AnatomyLayerId, THREE.Group>;
  partMeshes: Map<string, THREE.Mesh[]>;
  allPickableMeshes: THREE.Mesh[];
  flowTracks: BloodFlowTrack[];
  beatTargets: Array<{ object: THREE.Object3D; baseScale: THREE.Vector3; phase: number; amp: number }>;
  defaultCameraPos: THREE.Vector3;
  defaultTarget: THREE.Vector3;
  dispose: () => void;
}

interface BuildContext {
  root: THREE.Group;
  layerGroups: Record<AnatomyLayerId, THREE.Group>;
  partMeshes: Map<string, THREE.Mesh[]>;
  allPickableMeshes: THREE.Mesh[];
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  flowTracks: BloodFlowTrack[];
  beatTargets: Array<{ object: THREE.Object3D; baseScale: THREE.Vector3; phase: number; amp: number }>;
  maxAnisotropy: number;
}

function createCtx(maxAnisotropy: number): BuildContext {
  const root = new THREE.Group();
  const layerIds: AnatomyLayerId[] = ['skin', 'muscles', 'bones', 'vessels', 'nerves', 'organs'];
  const layerGroups = {} as Record<AnatomyLayerId, THREE.Group>;
  for (const id of layerIds) {
    const g = new THREE.Group();
    g.name = `layer-${id}`;
    root.add(g);
    layerGroups[id] = g;
  }
  return {
    root,
    layerGroups,
    partMeshes: new Map(),
    allPickableMeshes: [],
    geometries: [],
    materials: [],
    textures: [],
    flowTracks: [],
    beatTargets: [],
    maxAnisotropy,
  };
}

function trackGeo<T extends THREE.BufferGeometry>(ctx: BuildContext, geo: T): T {
  ctx.geometries.push(geo);
  return geo;
}

function trackMat<T extends THREE.Material>(ctx: BuildContext, mat: T): T {
  ctx.materials.push(mat);
  return mat;
}

function createNoiseTexture(
  ctx: BuildContext,
  options: {
    size?: number;
    baseHex: string;
    veinHex: string;
    mode: 'sulci' | 'folia' | 'fiber' | 'bone' | 'mottle' | 'lung';
    bump?: boolean;
  }
): THREE.CanvasTexture {
  const size = options.size ?? 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const c = canvas.getContext('2d');
  if (c) {
    c.fillStyle = options.bump ? '#808080' : options.baseHex;
    c.fillRect(0, 0, size, size);

    const strokeColor = options.bump ? '#2a2a2a' : options.veinHex;
    c.strokeStyle = strokeColor;

    if (options.mode === 'sulci') {
      c.lineCap = 'round';
      for (let i = 0; i < 42; i++) {
        c.lineWidth = 2 + (i % 4) * 1.4;
        c.globalAlpha = 0.28 + (i % 5) * 0.08;
        c.beginPath();
        const y0 = (i * 29) % size;
        c.moveTo(-10, y0);
        for (let x = 0; x <= size + 16; x += 24) {
          const wave = Math.sin(x * 0.045 + i * 1.3) * 11 + Math.cos(x * 0.09 - i * 0.7) * 5;
          c.lineTo(x, y0 + wave);
        }
        c.stroke();
      }
    } else if (options.mode === 'folia') {
      c.lineCap = 'round';
      for (let y = 0; y < size; y += 7) {
        c.lineWidth = 2.2;
        c.globalAlpha = 0.45;
        c.beginPath();
        c.moveTo(0, y);
        c.quadraticCurveTo(size * 0.5, y + Math.sin(y * 0.08) * 6, size, y);
        c.stroke();
      }
    } else if (options.mode === 'fiber') {
      for (let i = 0; i < 65; i++) {
        c.lineWidth = 1 + (i % 3) * 0.8;
        c.globalAlpha = 0.2 + (i % 4) * 0.05;
        const x = (i * 4.1) % size;
        c.beginPath();
        c.moveTo(x, 0);
        c.bezierCurveTo(x + 8, size * 0.35, x - 8, size * 0.7, x, size);
        c.stroke();
      }
    } else if (options.mode === 'bone') {
      c.fillStyle = strokeColor;
      for (let i = 0; i < 120; i++) {
        c.globalAlpha = 0.08 + (i % 4) * 0.03;
        const rx = (i * 53) % size;
        const ry = (i * 97) % size;
        c.beginPath();
        c.arc(rx, ry, 2 + (i % 5), 0, Math.PI * 2);
        c.fill();
      }
    } else if (options.mode === 'lung') {
      c.lineWidth = 1.2;
      c.globalAlpha = 0.22;
      for (let i = 0; i < 36; i++) {
        const cx = (i * 71) % size;
        const cy = (i * 43) % size;
        const r = 10 + (i % 5) * 4;
        c.beginPath();
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2;
          const px = cx + Math.cos(ang) * r;
          const py = cy + Math.sin(ang) * r;
          if (a === 0) c.moveTo(px, py);
          else c.lineTo(px, py);
        }
        c.closePath();
        c.stroke();
      }
    } else {
      c.fillStyle = strokeColor;
      for (let i = 0; i < 70; i++) {
        c.globalAlpha = 0.14;
        const rx = (i * 47) % size;
        const ry = (i * 83) % size;
        c.beginPath();
        c.arc(rx, ry, 6 + (i % 7) * 3, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(4, ctx.maxAnisotropy || 1);
  if (!options.bump) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  ctx.textures.push(tex);
  return tex;
}

function makeMat(
  ctx: BuildContext,
  color: number,
  opts?: {
    roughness?: number;
    metalness?: number;
    transparent?: boolean;
    opacity?: number;
    emissive?: number;
    emissiveIntensity?: number;
    map?: THREE.Texture;
    bumpMap?: THREE.Texture;
    bumpScale?: number;
    side?: THREE.Side;
    depthWrite?: boolean;
  }
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts?.roughness ?? 0.56,
    metalness: opts?.metalness ?? 0.04,
    transparent: opts?.transparent ?? false,
    opacity: opts?.opacity ?? 1,
    emissive: opts?.emissive ?? 0x000000,
    emissiveIntensity: opts?.emissiveIntensity ?? 0,
    map: opts?.map ?? null,
    bumpMap: opts?.bumpMap ?? null,
    bumpScale: opts?.bumpScale ?? 0.04,
    side: opts?.side ?? THREE.FrontSide,
    depthWrite: opts?.depthWrite ?? !(opts?.transparent ?? false),
  });
  mat.userData.baseColor = mat.color.getHex();
  mat.userData.baseEmissive = mat.emissive.getHex();
  mat.userData.baseEmissiveIntensity = mat.emissiveIntensity;
  return trackMat(ctx, mat);
}

function addMesh(
  ctx: BuildContext,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  layer: AnatomyLayerId,
  partId?: string,
  parent?: THREE.Object3D
): THREE.Mesh {
  trackGeo(ctx, geo);
  // Clone material when partId is provided so highlighting one part doesn't tint unlinked siblings
  const finalMat = partId ? mat.clone() : mat;
  if (partId) {
    const std = finalMat as THREE.MeshStandardMaterial;
    std.userData.baseColor = std.color.getHex();
    std.userData.baseEmissive = std.emissive.getHex();
    std.userData.baseEmissiveIntensity = std.emissiveIntensity;
    trackMat(ctx, finalMat);
  }
  const mesh = new THREE.Mesh(geo, finalMat);
  mesh.castShadow = !((finalMat as THREE.MeshStandardMaterial).transparent);
  mesh.receiveShadow = true;
  mesh.userData.layer = layer;
  if (partId) {
    mesh.userData.partId = partId;
    const list = ctx.partMeshes.get(partId) ?? [];
    list.push(mesh);
    ctx.partMeshes.set(partId, list);
  }
  ctx.allPickableMeshes.push(mesh);
  (parent ?? ctx.layerGroups[layer]).add(mesh);
  return mesh;
}

function addTube(
  ctx: BuildContext,
  points: THREE.Vector3[],
  radius: number,
  mat: THREE.Material,
  layer: AnatomyLayerId,
  partId?: string,
  tubularSegments = 28,
  radialSegments = 12,
  parent?: THREE.Object3D
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  return addMesh(ctx, geo, mat, layer, partId, parent);
}

function deformOrganic(geo: THREE.BufferGeometry, amp = 0.08, freq = 3.2): THREE.BufferGeometry {
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n =
      Math.sin(x * freq + 0.5) * Math.cos(y * freq * 1.1) * Math.sin(z * freq + 1.1) * amp;
    const len = Math.sqrt(x * x + y * y + z * z) || 1;
    pos.setXYZ(i, x + (x / len) * n, y + (y / len) * n, z + (z / len) * n);
  }
  geo.computeVertexNormals();
  return geo;
}

// ============================================================
// 1. SPECIAL HUMAN HEART MODULE
// ============================================================
function buildHeart(ctx: BuildContext): { cam: THREE.Vector3; target: THREE.Vector3 } {
  const myoTex = createNoiseTexture(ctx, { baseHex: '#94323F', veinHex: '#4E151D', mode: 'fiber' });
  const myoBump = createNoiseTexture(ctx, { baseHex: '#808080', veinHex: '#202020', mode: 'fiber', bump: true });

  const lvMat = makeMat(ctx, 0xa83b48, { map: myoTex, bumpMap: myoBump, bumpScale: 0.035, roughness: 0.42 });
  const rvMat = makeMat(ctx, 0x8d3544, { map: myoTex, bumpMap: myoBump, bumpScale: 0.03, roughness: 0.46 });
  const raMat = makeMat(ctx, 0x73415a, { roughness: 0.48 });
  const laMat = makeMat(ctx, 0xb24a56, { roughness: 0.44 });
  const aortaMat = makeMat(ctx, 0xc23e4a, { roughness: 0.34 });
  const veinMat = makeMat(ctx, 0x456990, { roughness: 0.4 });
  const paMat = makeMat(ctx, 0x4d749c, { roughness: 0.42 });
  const valveMat = makeMat(ctx, 0xe8ded0, { roughness: 0.38, metalness: 0.08 });
  const fatMat = makeMat(ctx, 0xd8b97c, { roughness: 0.65 });

  // Chamber pivot group for animated heartbeat
  const chambersGroup = new THREE.Group();
  ctx.layerGroups.organs.add(chambersGroup);

  // Left Ventricle (thick muscular apex pointing slightly left/anterior/down)
  const lvGeo = deformOrganic(new THREE.SphereGeometry(0.68, 28, 24), 0.04, 3.0);
  lvGeo.scale(0.82, 1.38, 0.85);
  const lv = addMesh(ctx, lvGeo, lvMat, 'organs', 'heart-lv', chambersGroup);
  lv.position.set(0.32, -0.35, -0.05);
  lv.rotation.set(0.12, 0, -0.34);

  // Right Ventricle (anterior crescent wrap)
  const rvGeo = deformOrganic(new THREE.SphereGeometry(0.58, 26, 22), 0.035, 3.4);
  rvGeo.scale(0.84, 1.18, 0.72);
  const rv = addMesh(ctx, rvGeo, rvMat, 'organs', 'heart-rv', chambersGroup);
  rv.position.set(-0.26, -0.26, 0.24);
  rv.rotation.set(0.08, 0.28, -0.18);

  // Right Atrium (upper right border)
  const raGeo = deformOrganic(new THREE.SphereGeometry(0.46, 24, 20), 0.03, 4.0);
  raGeo.scale(0.88, 1.0, 0.88);
  const ra = addMesh(ctx, raGeo, raMat, 'organs', 'heart-ra', chambersGroup);
  ra.position.set(-0.62, 0.42, 0.08);

  // Left Atrium (upper posterior base)
  const laGeo = deformOrganic(new THREE.SphereGeometry(0.44, 24, 20), 0.025, 4.0);
  laGeo.scale(1.05, 0.85, 0.82);
  const la = addMesh(ctx, laGeo, laMat, 'organs', 'heart-la', chambersGroup);
  la.position.set(0.48, 0.46, -0.22);

  // Coronary sulcus subtle epicardial fat & LAD vessel
  addTube(
    ctx,
    [
      new THREE.Vector3(-0.08, 0.22, 0.56),
      new THREE.Vector3(0.05, -0.22, 0.62),
      new THREE.Vector3(0.28, -0.78, 0.44),
      new THREE.Vector3(0.5, -1.06, 0.14),
    ],
    0.04,
    fatMat,
    'organs',
    undefined,
    24,
    8,
    chambersGroup
  );
  addTube(
    ctx,
    [
      new THREE.Vector3(-0.06, 0.24, 0.59),
      new THREE.Vector3(0.06, -0.22, 0.66),
      new THREE.Vector3(0.28, -0.76, 0.49),
    ],
    0.024,
    aortaMat,
    'vessels',
    'heart-aorta'
  );

  // Fibrous Valve Rings (visible at base cutaway ring hint / front orientation)
  const valveGroup = new THREE.Group();
  valveGroup.position.set(0, 0.14, 0.16);
  ctx.layerGroups.organs.add(valveGroup);
  const ringConfigs = [
    { x: -0.34, y: 0.02, z: 0.08, r: 0.16, rotX: 0.9 },
    { x: 0.24, y: 0.06, z: -0.05, r: 0.15, rotX: 0.85 },
    { x: -0.04, y: 0.22, z: 0.24, r: 0.12, rotX: 0.4 },
    { x: 0.08, y: 0.2, z: 0.06, r: 0.12, rotX: 0.5 },
  ];
  for (const rc of ringConfigs) {
    const t = addMesh(ctx, new THREE.TorusGeometry(rc.r, 0.032, 10, 22), valveMat, 'organs', 'heart-valves', valveGroup);
    t.position.set(rc.x, rc.y, rc.z);
    t.rotation.x = rc.rotX;
  }

  // Aorta & Aortic Arch + 3 superior branches
  addTube(
    ctx,
    [
      new THREE.Vector3(0.05, 0.18, 0.0),
      new THREE.Vector3(0.14, 0.78, 0.02),
      new THREE.Vector3(0.02, 1.18, -0.06),
      new THREE.Vector3(-0.2, 1.24, -0.22),
      new THREE.Vector3(-0.28, 0.72, -0.46),
      new THREE.Vector3(-0.18, -0.55, -0.52),
    ],
    0.19,
    aortaMat,
    'vessels',
    'heart-aorta',
    40,
    16
  );
  // Brachiocephalic, Left Common Carotid, Left Subclavian
  addTube(
    ctx,
    [new THREE.Vector3(-0.08, 1.18, -0.06), new THREE.Vector3(-0.18, 1.56, -0.02)],
    0.068,
    aortaMat,
    'vessels',
    'heart-aorta'
  );
  addTube(
    ctx,
    [new THREE.Vector3(0.06, 1.22, -0.1), new THREE.Vector3(0.1, 1.62, -0.08)],
    0.056,
    aortaMat,
    'vessels',
    'heart-aorta'
  );
  addTube(
    ctx,
    [new THREE.Vector3(0.22, 1.12, -0.18), new THREE.Vector3(0.32, 1.52, -0.18)],
    0.056,
    aortaMat,
    'vessels',
    'heart-aorta'
  );

  // Pulmonary Trunk bifurcating into Left & Right Pulmonary Arteries
  addTube(
    ctx,
    [
      new THREE.Vector3(-0.14, 0.18, 0.34),
      new THREE.Vector3(0.06, 0.74, 0.24),
      new THREE.Vector3(0.45, 0.84, 0.08),
      new THREE.Vector3(0.95, 0.82, -0.06),
    ],
    0.145,
    paMat,
    'vessels',
    'heart-pa',
    30,
    14
  );
  addTube(
    ctx,
    [
      new THREE.Vector3(0.12, 0.76, 0.18),
      new THREE.Vector3(-0.42, 0.76, -0.02),
      new THREE.Vector3(-0.98, 0.74, -0.14),
    ],
    0.125,
    paMat,
    'vessels',
    'heart-pa'
  );

  // Superior & Inferior Vena Cava -> Right Atrium
  addTube(
    ctx,
    [new THREE.Vector3(-0.66, 0.52, -0.04), new THREE.Vector3(-0.68, 1.48, -0.08)],
    0.15,
    veinMat,
    'vessels',
    'heart-ra'
  );
  addTube(
    ctx,
    [new THREE.Vector3(-0.62, 0.15, -0.14), new THREE.Vector3(-0.56, -0.98, -0.26)],
    0.14,
    veinMat,
    'vessels',
    'heart-ra'
  );

  // 4 Pulmonary Veins -> Left Atrium (oxygenated)
  for (const offsetY of [0.54, 0.34]) {
    addTube(
      ctx,
      [new THREE.Vector3(0.55, offsetY, -0.24), new THREE.Vector3(1.06, offsetY + 0.04, -0.28)],
      0.065,
      laMat,
      'vessels',
      'heart-la'
    );
    addTube(
      ctx,
      [new THREE.Vector3(0.28, offsetY, -0.34), new THREE.Vector3(-0.92, offsetY + 0.02, -0.44)],
      0.06,
      laMat,
      'vessels',
      'heart-la'
    );
  }

  // Heartbeat targets
  ctx.beatTargets.push(
    { object: lv, baseScale: lv.scale.clone(), phase: 0, amp: 0.055 },
    { object: rv, baseScale: rv.scale.clone(), phase: 0.15, amp: 0.05 },
    { object: ra, baseScale: ra.scale.clone(), phase: Math.PI * 0.65, amp: 0.042 },
    { object: la, baseScale: la.scale.clone(), phase: Math.PI * 0.65, amp: 0.042 }
  );

  // Animated blood-flow particle paths (oxygenated crimson + deoxygenated steel-blue)
  const addFlowTrack = (pts: THREE.Vector3[], color: number, count: number, speed: number) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const particleGeo = trackGeo(ctx, new THREE.SphereGeometry(0.055, 10, 10));
    const particleMat = trackMat(
      ctx,
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.85,
        roughness: 0.2,
      })
    );
    const particles: THREE.Mesh[] = [];
    const offsets: number[] = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(particleGeo, particleMat);
      m.userData.isFlowParticle = true;
      ctx.layerGroups.vessels.add(m);
      particles.push(m);
      offsets.push(i / count);
    }
    ctx.flowTracks.push({ curve, color, particles, offsets, speed });
  };

  // Deoxygenated: SVC -> RA -> RV -> Pulmonary Artery
  addFlowTrack(
    [
      new THREE.Vector3(-0.68, 1.48, -0.06),
      new THREE.Vector3(-0.64, 0.45, 0.16),
      new THREE.Vector3(-0.28, -0.26, 0.46),
      new THREE.Vector3(-0.1, 0.24, 0.5),
      new THREE.Vector3(0.06, 0.78, 0.28),
      new THREE.Vector3(0.95, 0.84, -0.04),
    ],
    0x5ca6e6,
    7,
    0.26
  );

  // Oxygenated: Pulmonary Veins -> LA -> LV -> Aortic Arch
  addFlowTrack(
    [
      new THREE.Vector3(1.06, 0.58, -0.24),
      new THREE.Vector3(0.5, 0.46, -0.1),
      new THREE.Vector3(0.36, -0.35, 0.2),
      new THREE.Vector3(0.14, 0.62, 0.14),
      new THREE.Vector3(0.04, 1.24, -0.04),
      new THREE.Vector3(-0.26, 0.72, -0.44),
      new THREE.Vector3(-0.18, -0.58, -0.52),
    ],
    0xff5f6d,
    8,
    0.29
  );

  return { cam: new THREE.Vector3(0.2, 0.55, 4.4), target: new THREE.Vector3(0, 0.15, 0) };
}

// ============================================================
// 2. SPECIAL HUMAN BRAIN MODULE
// ============================================================
function buildBrain(ctx: BuildContext): { cam: THREE.Vector3; target: THREE.Vector3 } {
  const sulciTex = createNoiseTexture(ctx, { baseHex: '#d5a9a2', veinHex: '#8d5d58', mode: 'sulci' });
  const sulciBump = createNoiseTexture(ctx, { baseHex: '#808080', veinHex: '#202020', mode: 'sulci', bump: true });
  const foliaTex = createNoiseTexture(ctx, { baseHex: '#b98386', veinHex: '#6c4045', mode: 'folia' });
  const foliaBump = createNoiseTexture(ctx, { baseHex: '#808080', veinHex: '#262626', mode: 'folia', bump: true });

  const frontalMat = makeMat(ctx, 0xdcaeb0, { map: sulciTex, bumpMap: sulciBump, bumpScale: 0.055, roughness: 0.52 });
  const parietalMat = makeMat(ctx, 0xd39f9a, { map: sulciTex, bumpMap: sulciBump, bumpScale: 0.055, roughness: 0.52 });
  const temporalMat = makeMat(ctx, 0xc79299, { map: sulciTex, bumpMap: sulciBump, bumpScale: 0.05, roughness: 0.54 });
  const occipitalMat = makeMat(ctx, 0xb88692, { map: sulciTex, bumpMap: sulciBump, bumpScale: 0.05, roughness: 0.54 });
  const cerebellumMat = makeMat(ctx, 0xa86f77, { map: foliaTex, bumpMap: foliaBump, bumpScale: 0.05, roughness: 0.58 });
  const stemMat = makeMat(ctx, 0xdfd0be, { roughness: 0.46 });

  for (const side of [-1, 1]) {
    // Frontal Lobe (anterior +Z)
    const fGeo = deformOrganic(new THREE.SphereGeometry(0.64, 24, 20), 0.05, 5.2);
    fGeo.scale(0.68, 0.88, 1.05);
    const f = addMesh(ctx, fGeo, frontalMat, 'organs', 'brain-frontal');
    f.position.set(side * 0.46, 0.46, 0.54);

    // Parietal Lobe (superior dorsal)
    const pGeo = deformOrganic(new THREE.SphereGeometry(0.6, 24, 20), 0.05, 5.4);
    pGeo.scale(0.7, 0.82, 0.88);
    const p = addMesh(ctx, pGeo, parietalMat, 'organs', 'brain-parietal');
    p.position.set(side * 0.46, 0.58, -0.24);

    // Temporal Lobe (lateral inferior)
    const tGeo = deformOrganic(new THREE.SphereGeometry(0.46, 22, 18), 0.04, 5.6);
    tGeo.scale(0.62, 0.56, 1.2);
    const t = addMesh(ctx, tGeo, temporalMat, 'organs', 'brain-temporal');
    t.position.set(side * 0.68, 0.02, 0.08);
    t.rotation.x = 0.14;

    // Occipital Lobe (posterior -Z)
    const oGeo = deformOrganic(new THREE.SphereGeometry(0.48, 22, 18), 0.045, 5.0);
    oGeo.scale(0.68, 0.72, 0.82);
    const o = addMesh(ctx, oGeo, occipitalMat, 'organs', 'brain-occipital');
    o.position.set(side * 0.4, 0.22, -0.84);

    // Cerebellum Hemispheres
    const cGeo = deformOrganic(new THREE.SphereGeometry(0.42, 22, 18), 0.025, 8.0);
    cGeo.scale(0.88, 0.62, 0.72);
    const c = addMesh(ctx, cGeo, cerebellumMat, 'organs', 'brain-cerebellum');
    c.position.set(side * 0.36, -0.44, -0.58);
  }

  // Central Vermis
  const vermis = addMesh(ctx, new THREE.SphereGeometry(0.24, 16, 14), cerebellumMat, 'organs', 'brain-cerebellum');
  vermis.scale.set(0.65, 0.9, 1.0);
  vermis.position.set(0, -0.44, -0.58);

  // Brainstem: Midbrain, Pons, Medulla Oblongata
  const midbrain = addMesh(ctx, new THREE.CylinderGeometry(0.2, 0.22, 0.32, 18), stemMat, 'nerves', 'brain-stem');
  midbrain.position.set(0, -0.1, -0.16);
  midbrain.rotation.x = 0.22;

  const pons = addMesh(ctx, new THREE.SphereGeometry(0.26, 18, 16), stemMat, 'nerves', 'brain-stem');
  pons.scale.set(1.02, 0.86, 0.92);
  pons.position.set(0, -0.36, -0.08);

  const medulla = addMesh(ctx, new THREE.CylinderGeometry(0.18, 0.13, 0.56, 18), stemMat, 'nerves', 'brain-stem');
  medulla.position.set(0, -0.78, -0.16);
  medulla.rotation.x = 0.15;

  // Major cranial vessel accent
  const vesselMat = makeMat(ctx, 0xa83846, { roughness: 0.38 });
  addTube(
    ctx,
    [new THREE.Vector3(-0.08, -0.82, -0.04), new THREE.Vector3(-0.14, -0.25, 0.08), new THREE.Vector3(-0.28, 0.22, 0.25)],
    0.025,
    vesselMat,
    'vessels',
    'brain-frontal'
  );
  addTube(
    ctx,
    [new THREE.Vector3(0.08, -0.82, -0.04), new THREE.Vector3(0.14, -0.25, 0.08), new THREE.Vector3(0.28, 0.22, 0.25)],
    0.025,
    vesselMat,
    'vessels',
    'brain-frontal'
  );

  return { cam: new THREE.Vector3(2.8, 0.85, 3.3), target: new THREE.Vector3(0, 0.05, 0) };
}

// ============================================================
// 3. SHARED MULTI-LAYER FULL HUMAN BODY BUILDER
// ============================================================
function buildFullBodyRig(
  ctx: BuildContext,
  focus:
    | 'skeleton'
    | 'muscular'
    | 'nervous'
    | 'circulatory'
    | 'digestive'
    | 'urinary'
    | 'reproductive'
    | 'endocrine'
    | 'lymphatic'
): { cam: THREE.Vector3; target: THREE.Vector3 } {
  const boneTex = createNoiseTexture(ctx, { baseHex: '#dfd7c5', veinHex: '#a89d88', mode: 'bone' });
  const boneMat = makeMat(ctx, 0xe2dac8, { map: boneTex, roughness: 0.62 });
  const muscleTex = createNoiseTexture(ctx, { baseHex: '#9d4349', veinHex: '#5e1d24', mode: 'fiber' });
  const muscleMat = makeMat(ctx, 0xa2464c, { map: muscleTex, roughness: 0.54, transparent: focus !== 'muscular', opacity: focus === 'muscular' ? 0.96 : 0.72 });
  const skinMat = makeMat(ctx, 0xd4a992, {
    roughness: 0.7,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const arteryMat = makeMat(ctx, 0xc93b49, { roughness: 0.36 });
  const veinMat = makeMat(ctx, 0x4b74a6, { roughness: 0.4 });
  const nerveMat = makeMat(ctx, 0xe2c36b, { roughness: 0.42, emissive: 0x3b2e0c, emissiveIntensity: 0.22 });
  const organMat = makeMat(ctx, 0x8e3a46, { roughness: 0.48 });

  // ----- SKIN LAYER (Translucent Anatomical Envelope) -----
  const sHead = addMesh(ctx, new THREE.SphereGeometry(0.32, 20, 18), skinMat, 'skin');
  sHead.scale.set(0.86, 1.06, 0.95);
  sHead.position.set(0, 2.08, 0);
  const sTorso = addMesh(ctx, new THREE.CapsuleGeometry(0.46, 0.95, 10, 18), skinMat, 'skin');
  sTorso.scale.set(1.02, 1.0, 0.68);
  sTorso.position.set(0, 0.92, 0);
  for (const side of [-1, 1]) {
    const sArm = addMesh(ctx, new THREE.CapsuleGeometry(0.14, 1.15, 6, 12), skinMat, 'skin');
    sArm.position.set(side * 0.72, 0.92, 0);
    sArm.rotation.z = side * -0.14;
    const sLeg = addMesh(ctx, new THREE.CapsuleGeometry(0.18, 1.55, 6, 12), skinMat, 'skin');
    sLeg.position.set(side * 0.26, -0.78, 0);
  }

  // ----- BONES LAYER (Skeleton) -----
  const skull = addMesh(ctx, new THREE.SphereGeometry(0.28, 20, 16), boneMat, 'bones', 'skel-skull');
  skull.scale.set(0.86, 1.02, 0.94);
  skull.position.set(0, 2.08, 0);
  const jaw = addMesh(ctx, new THREE.BoxGeometry(0.24, 0.16, 0.22), boneMat, 'bones', 'skel-skull');
  jaw.position.set(0, 1.84, 0.08);

  // Vertebral column
  for (let i = 0; i < 16; i++) {
    const y = 1.72 - i * 0.092;
    const v = addMesh(ctx, new THREE.CylinderGeometry(0.065, 0.072, 0.065, 10), boneMat, 'bones', 'skel-spine');
    v.position.set(0, y, -0.12 + Math.sin(i * 0.36) * 0.025);
  }

  // Ribcage & Sternum
  const sternum = addMesh(ctx, new THREE.BoxGeometry(0.11, 0.56, 0.06), boneMat, 'bones', 'skel-ribcage');
  sternum.position.set(0, 1.24, 0.24);
  for (let i = 0; i < 8; i++) {
    const y = 1.5 - i * 0.085;
    const r = 0.26 + Math.sin((i / 7) * Math.PI * 0.85) * 0.14;
    const rib = addMesh(ctx, new THREE.TorusGeometry(r, 0.02, 8, 22, Math.PI * 1.48), boneMat, 'bones', 'skel-ribcage');
    rib.rotation.x = Math.PI / 2;
    rib.rotation.z = Math.PI * 0.76;
    rib.scale.set(1.06, 0.72, 1);
    rib.position.set(0, y, 0.02);
  }

  // Clavicles & Pelvis
  for (const side of [-1, 1]) {
    addTube(
      ctx,
      [new THREE.Vector3(side * 0.06, 1.56, 0.2), new THREE.Vector3(side * 0.34, 1.6, 0.12), new THREE.Vector3(side * 0.56, 1.58, 0.0)],
      0.028,
      boneMat,
      'bones',
      'skel-ribcage'
    );
    const wing = addMesh(ctx, new THREE.TorusGeometry(0.22, 0.048, 10, 18, Math.PI * 1.3), boneMat, 'bones', 'skel-spine');
    wing.position.set(side * 0.18, 0.24, 0.0);
    wing.rotation.set(0.25, side * -0.45, side * 0.4);

    // Arms (Humerus + Forearm)
    addTube(
      ctx,
      [new THREE.Vector3(side * 0.58, 1.52, 0), new THREE.Vector3(side * 0.68, 0.96, 0.02), new THREE.Vector3(side * 0.78, 0.38, 0.06)],
      0.042,
      boneMat,
      'bones'
    );
    // Legs (Femur + Tibia)
    addTube(
      ctx,
      [new THREE.Vector3(side * 0.24, 0.16, 0), new THREE.Vector3(side * 0.26, -0.68, 0.02), new THREE.Vector3(side * 0.25, -1.55, 0)],
      0.056,
      boneMat,
      'bones'
    );
  }

  // ----- MUSCLES LAYER -----
  for (const side of [-1, 1]) {
    // Deltoid (IM landmark!)
    const delt = addMesh(ctx, new THREE.SphereGeometry(0.16, 16, 14), muscleMat, 'muscles', 'musc-deltoid');
    delt.scale.set(0.95, 1.28, 0.95);
    delt.position.set(side * 0.59, 1.46, 0.02);

    // Pectoralis
    const pec = addMesh(ctx, new THREE.BoxGeometry(0.32, 0.28, 0.12), muscleMat, 'muscles');
    pec.position.set(side * 0.2, 1.32, 0.26);
    pec.rotation.y = side * -0.18;

    // Biceps & Forearm
    const bi = addMesh(ctx, new THREE.CapsuleGeometry(0.088, 0.42, 6, 12), muscleMat, 'muscles');
    bi.position.set(side * 0.66, 1.06, 0.03);
    bi.rotation.z = side * -0.15;

    // Quadriceps / Vastus Lateralis (Infant IM landmark!)
    const quad = addMesh(ctx, new THREE.CapsuleGeometry(0.14, 0.62, 8, 14), muscleMat, 'muscles', 'musc-quad');
    quad.position.set(side * 0.26, -0.34, 0.04);

    // Gastrocnemius / Calf
    const calf = addMesh(ctx, new THREE.CapsuleGeometry(0.105, 0.52, 8, 12), muscleMat, 'muscles');
    calf.position.set(side * 0.25, -1.16, -0.02);
  }
  const abs = addMesh(ctx, new THREE.BoxGeometry(0.32, 0.66, 0.12), muscleMat, 'muscles');
  abs.position.set(0, 0.78, 0.21);

  // ----- VESSELS LAYER -----
  const heartMini = addMesh(ctx, new THREE.SphereGeometry(0.16, 16, 14), arteryMat, 'vessels', 'circ-radial');
  heartMini.scale.set(0.88, 1.15, 0.85);
  heartMini.position.set(0.08, 1.24, 0.08);
  addTube(
    ctx,
    [new THREE.Vector3(0.04, 1.32, 0.05), new THREE.Vector3(0.04, 0.45, 0.02), new THREE.Vector3(0.22, -0.5, 0.04), new THREE.Vector3(0.24, -1.42, 0.04)],
    0.032,
    arteryMat,
    'vessels'
  );
  addTube(
    ctx,
    [new THREE.Vector3(-0.04, 1.32, 0.04), new THREE.Vector3(-0.04, 0.45, 0.01), new THREE.Vector3(-0.22, -0.5, 0.03), new THREE.Vector3(-0.24, -1.42, 0.03)],
    0.032,
    veinMat,
    'vessels'
  );
  for (const side of [-1, 1]) {
    addTube(
      ctx,
      [new THREE.Vector3(side * 0.06, 1.46, 0.06), new THREE.Vector3(side * 0.1, 1.98, 0.04)],
      0.02,
      arteryMat,
      'vessels'
    );
    // Brachial / Radial Artery
    addTube(
      ctx,
      [new THREE.Vector3(side * 0.14, 1.42, 0.06), new THREE.Vector3(side * 0.56, 1.44, 0.06), new THREE.Vector3(side * 0.68, 0.92, 0.08), new THREE.Vector3(side * 0.78, 0.42, 0.12)],
      0.022,
      arteryMat,
      'vessels',
      'circ-radial'
    );
    addTube(
      ctx,
      [new THREE.Vector3(side * 0.12, 1.36, 0.04), new THREE.Vector3(side * 0.54, 1.38, 0.04), new THREE.Vector3(side * 0.71, 0.88, 0.06), new THREE.Vector3(side * 0.8, 0.4, 0.1)],
      0.02,
      veinMat,
      'vessels'
    );
  }

  // ----- NERVES LAYER -----
  const nBrain = addMesh(ctx, new THREE.SphereGeometry(0.18, 16, 12), nerveMat, 'nerves');
  nBrain.scale.set(0.9, 0.78, 1.0);
  nBrain.position.set(0, 2.1, -0.02);
  addTube(
    ctx,
    [new THREE.Vector3(0, 1.98, -0.08), new THREE.Vector3(0, 1.0, -0.1), new THREE.Vector3(0, 0.28, -0.08)],
    0.026,
    nerveMat,
    'nerves'
  );
  for (const side of [-1, 1]) {
    // Brachial nerve branches
    addTube(
      ctx,
      [new THREE.Vector3(0, 1.56, -0.08), new THREE.Vector3(side * 0.56, 1.46, -0.04), new THREE.Vector3(side * 0.76, 0.44, 0.02)],
      0.014,
      nerveMat,
      'nerves'
    );
    // Sciatic nerve (highlighted nursing IM safety landmark!)
    addTube(
      ctx,
      [new THREE.Vector3(side * 0.05, 0.34, -0.08), new THREE.Vector3(side * 0.22, 0.12, -0.1), new THREE.Vector3(side * 0.25, -0.78, -0.08), new THREE.Vector3(side * 0.24, -1.5, -0.05)],
      0.022,
      nerveMat,
      'nerves',
      'nerv-sciatic'
    );
  }

  // ----- INTERNAL ORGANS LAYER (System-specific detail) -----
  if (focus === 'digestive') {
    const liver = addMesh(ctx, new THREE.SphereGeometry(0.24, 18, 14), makeMat(ctx, 0x7c3330, { roughness: 0.45 }), 'organs');
    liver.scale.set(1.2, 0.72, 0.8);
    liver.position.set(-0.14, 0.98, 0.12);
    const stomach = addMesh(ctx, new THREE.SphereGeometry(0.16, 16, 14), makeMat(ctx, 0xb8666a, { roughness: 0.5 }), 'organs');
    stomach.scale.set(0.95, 1.2, 0.78);
    stomach.position.set(0.16, 0.88, 0.12);
    const colon = addMesh(ctx, new THREE.TorusGeometry(0.24, 0.068, 12, 24, Math.PI * 1.45), makeMat(ctx, 0xbd7f6d, { roughness: 0.56 }), 'organs', 'dig-colon');
    colon.position.set(0, 0.56, 0.1);
    colon.rotation.z = -Math.PI * 0.22;
    addMesh(ctx, new THREE.SphereGeometry(0.16, 16, 14), makeMat(ctx, 0xc98c7c, { roughness: 0.58 }), 'organs', 'dig-colon').position.set(0, 0.54, 0.12);
    addTube(ctx, [new THREE.Vector3(0, 1.65, 0.04), new THREE.Vector3(0, 1.02, 0.06)], 0.03, makeMat(ctx, 0xc2777a), 'organs');
  } else if (focus === 'urinary') {
    for (const side of [-1, 1]) {
      const k = addMesh(ctx, new THREE.SphereGeometry(0.13, 16, 14), makeMat(ctx, 0x8f343d), 'organs');
      k.scale.set(0.75, 1.22, 0.65);
      k.position.set(side * 0.2, 0.84 - (side === -1 ? 0.06 : 0), -0.02);
      addTube(
        ctx,
        [new THREE.Vector3(side * 0.16, 0.78, 0), new THREE.Vector3(side * 0.12, 0.45, 0.08), new THREE.Vector3(side * 0.06, 0.26, 0.12)],
        0.02,
        makeMat(ctx, 0xd9c2a6),
        'organs'
      );
    }
    const bladder = addMesh(ctx, new THREE.SphereGeometry(0.15, 18, 14), makeMat(ctx, 0xc98c66), 'organs', 'urin-bladder');
    bladder.scale.set(1.05, 0.9, 0.92);
    bladder.position.set(0, 0.22, 0.14);
    addTube(ctx, [new THREE.Vector3(0, 0.1, 0.14), new THREE.Vector3(0, -0.06, 0.14)], 0.022, makeMat(ctx, 0xc98c66), 'organs', 'urin-bladder');
  } else if (focus === 'reproductive') {
    const uterus = addMesh(ctx, new THREE.SphereGeometry(0.16, 18, 16), makeMat(ctx, 0xa84758), 'organs', 'rep-uterus');
    uterus.scale.set(0.95, 1.28, 0.72);
    uterus.position.set(0, 0.26, 0.08);
    for (const side of [-1, 1]) {
      addTube(
        ctx,
        [new THREE.Vector3(side * 0.1, 0.38, 0.08), new THREE.Vector3(side * 0.28, 0.42, 0.06), new THREE.Vector3(side * 0.34, 0.32, 0.05)],
        0.024,
        makeMat(ctx, 0xc06d7a),
        'organs',
        'rep-uterus'
      );
      addMesh(ctx, new THREE.SphereGeometry(0.065, 12, 12), makeMat(ctx, 0xdcb4a4), 'organs', 'rep-uterus').position.set(side * 0.32, 0.28, 0.05);
    }
  } else if (focus === 'endocrine') {
    // Pituitary
    addMesh(ctx, new THREE.SphereGeometry(0.055, 12, 12), makeMat(ctx, 0xe0b26d), 'organs').position.set(0, 1.98, 0.06);
    // Thyroid (butterfly!)
    for (const side of [-1, 1]) {
      const th = addMesh(ctx, new THREE.SphereGeometry(0.095, 14, 12), makeMat(ctx, 0xc24958), 'organs', 'endo-thyroid');
      th.scale.set(0.7, 1.3, 0.65);
      th.position.set(side * 0.08, 1.66, 0.14);
    }
    addMesh(ctx, new THREE.BoxGeometry(0.12, 0.06, 0.06), makeMat(ctx, 0xc24958), 'organs', 'endo-thyroid').position.set(0, 1.65, 0.14);
    // Adrenals & Pancreas
    for (const side of [-1, 1]) {
      addMesh(ctx, new THREE.ConeGeometry(0.07, 0.09, 10), makeMat(ctx, 0xd8a855), 'organs').position.set(side * 0.18, 0.94, 0.02);
    }
    const panc = addMesh(ctx, new THREE.CapsuleGeometry(0.055, 0.26, 6, 10), makeMat(ctx, 0xd9be8a), 'organs');
    panc.rotation.z = Math.PI / 2;
    panc.position.set(0.06, 0.78, 0.08);
  } else if (focus === 'lymphatic') {
    const lymphMat = makeMat(ctx, 0x67a37e, { roughness: 0.45 });
    const spleen = addMesh(ctx, new THREE.SphereGeometry(0.14, 16, 12), makeMat(ctx, 0x762f3a), 'organs', 'lymph-spleen');
    spleen.scale.set(0.85, 1.25, 0.72);
    spleen.position.set(0.28, 0.96, 0.02);
    const thymus = addMesh(ctx, new THREE.BoxGeometry(0.14, 0.18, 0.08), lymphMat, 'organs');
    thymus.position.set(0, 1.38, 0.12);
    const nodePositions = [
      [-0.14, 1.72, 0.1], [0.14, 1.72, 0.1],
      [-0.44, 1.32, 0.06], [0.44, 1.32, 0.06],
      [-0.18, 0.18, 0.14], [0.18, 0.18, 0.14],
    ];
    for (const [nx, ny, nz] of nodePositions) {
      addMesh(ctx, new THREE.SphereGeometry(0.05, 10, 10), lymphMat, 'organs').position.set(nx, ny, nz);
    }
    addTube(ctx, [new THREE.Vector3(0, 0.2, 0.08), new THREE.Vector3(0, 1.48, 0.08)], 0.02, lymphMat, 'vessels');
  } else {
    // Default compact internal organs for full-body layer toggle
    for (const side of [-1, 1]) {
      const l = addMesh(ctx, new THREE.SphereGeometry(0.18, 14, 12), makeMat(ctx, 0xb8767d, { roughness: 0.6 }), 'organs');
      l.scale.set(0.8, 1.35, 0.75);
      l.position.set(side * 0.2, 1.24, 0.04);
    }
    addMesh(ctx, new THREE.SphereGeometry(0.12, 14, 12), organMat, 'organs').position.set(0.05, 1.18, 0.1);
    const liv = addMesh(ctx, new THREE.SphereGeometry(0.17, 14, 12), makeMat(ctx, 0x7a3430), 'organs');
    liv.scale.set(1.25, 0.65, 0.75);
    liv.position.set(-0.12, 0.88, 0.1);
  }

  return { cam: new THREE.Vector3(0.4, 0.65, 5.4), target: new THREE.Vector3(0, 0.4, 0) };
}

// ============================================================
// 4. DEDICATED ORGAN & SENSORY BUILDERS
// ============================================================
function buildLungs(ctx: BuildContext, withDiaphragm: boolean): { cam: THREE.Vector3; target: THREE.Vector3 } {
  const lungTex = createNoiseTexture(ctx, { baseHex: '#c9888c', veinHex: '#8d535a', mode: 'lung' });
  const lungMat = makeMat(ctx, 0xcf8e93, { map: lungTex, roughness: 0.62 });
  const tracheaMat = makeMat(ctx, 0xe2d8cc, { roughness: 0.48 });

  // Trachea & Cartilage C-rings
  addMesh(ctx, new THREE.CylinderGeometry(0.15, 0.16, 1.5, 20), tracheaMat, 'organs', 'lung-trachea').position.set(0, 1.28, 0);
  for (let i = 0; i < 11; i++) {
    const ring = addMesh(ctx, new THREE.TorusGeometry(0.165, 0.022, 8, 22), tracheaMat, 'organs', 'lung-trachea');
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 1.88 - i * 0.115, 0);
  }
  // Primary bronchi
  addTube(ctx, [new THREE.Vector3(0, 0.56, 0), new THREE.Vector3(-0.62, 0.22, -0.04)], 0.095, tracheaMat, 'organs', 'lung-trachea');
  addTube(ctx, [new THREE.Vector3(0, 0.56, 0), new THREE.Vector3(0.68, 0.18, -0.04)], 0.082, tracheaMat, 'organs', 'lung-trachea');

  // Right Lung (anatomical viewer left = -X): 3 distinct lobes
  const rSup = deformOrganic(new THREE.SphereGeometry(0.56, 22, 18), 0.04, 3.0);
  rSup.scale(0.82, 0.85, 0.78);
  addMesh(ctx, rSup, lungMat, 'organs', 'lung-right').position.set(-0.78, 0.46, 0);
  const rMid = deformOrganic(new THREE.SphereGeometry(0.54, 22, 18), 0.04, 3.2);
  rMid.scale(0.88, 0.62, 0.82);
  addMesh(ctx, rMid, lungMat, 'organs', 'lung-right').position.set(-0.82, -0.06, 0.06);
  const rInf = deformOrganic(new THREE.SphereGeometry(0.58, 22, 18), 0.04, 3.2);
  rInf.scale(0.9, 0.75, 0.84);
  addMesh(ctx, rInf, lungMat, 'organs', 'lung-right').position.set(-0.8, -0.58, -0.04);

  // Left Lung (viewer right = +X): 2 lobes + cardiac notch space
  const lSup = deformOrganic(new THREE.SphereGeometry(0.54, 22, 18), 0.04, 3.1);
  lSup.scale(0.76, 0.96, 0.78);
  addMesh(ctx, lSup, lungMat, 'organs').position.set(0.78, 0.36, 0);
  const lInf = deformOrganic(new THREE.SphereGeometry(0.56, 22, 18), 0.04, 3.1);
  lInf.scale(0.82, 0.88, 0.82);
  addMesh(ctx, lInf, lungMat, 'organs').position.set(0.82, -0.44, -0.04);

  // Pulmonary vessels
  const artMat = makeMat(ctx, 0x4f7ba8, { roughness: 0.4 });
  addTube(ctx, [new THREE.Vector3(0, 0.14, 0.16), new THREE.Vector3(-0.68, 0.16, 0.08)], 0.06, artMat, 'vessels');
  addTube(ctx, [new THREE.Vector3(0, 0.14, 0.16), new THREE.Vector3(0.68, 0.12, 0.08)], 0.06, artMat, 'vessels');

  if (withDiaphragm) {
    const diaphMat = makeMat(ctx, 0x9e3e49, { roughness: 0.56, side: THREE.DoubleSide });
    const dome = new THREE.SphereGeometry(1.48, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.44);
    dome.scale(1.06, 0.42, 0.68);
    const dm = addMesh(ctx, dome, diaphMat, 'muscles', 'resp-diaphragm');
    dm.position.set(0, -1.24, 0);
  }

  return { cam: new THREE.Vector3(0.15, 0.4, 4.9), target: new THREE.Vector3(0, 0.18, 0) };
}

function buildKidney(ctx: BuildContext): { cam: THREE.Vector3; target: THREE.Vector3 } {
  const cortexMat = makeMat(ctx, 0x8f323c, { roughness: 0.48 });
  const medullaMat = makeMat(ctx, 0xbe5662, { roughness: 0.5 });
  const pelvisMat = makeMat(ctx, 0xe0cda6, { roughness: 0.45 });
  const artMat = makeMat(ctx, 0xc73a48, { roughness: 0.36 });
  const veinMat = makeMat(ctx, 0x4870a1, { roughness: 0.4 });

  // Outer Bean Cortex
  const bean = deformOrganic(new THREE.SphereGeometry(0.92, 28, 22), 0.03, 2.2);
  bean.scale(0.76, 1.32, 0.58);
  addMesh(ctx, bean, cortexMat, 'organs', 'kid-cortex');

  // Medullary Pyramids visible in anterior cutaway plane
  for (let i = 0; i < 6; i++) {
    const angle = -1.15 + i * 0.46;
    const cone = addMesh(ctx, new THREE.ConeGeometry(0.18, 0.38, 12), medullaMat, 'organs', 'kid-cortex');
    cone.position.set(-Math.cos(angle) * 0.34, Math.sin(angle) * 0.56, 0.42);
    cone.rotation.z = angle - Math.PI / 2;
  }

  // Renal Pelvis & Ureter
  const pelvis = addMesh(ctx, new THREE.SphereGeometry(0.28, 18, 14), pelvisMat, 'organs', 'kid-cortex');
  pelvis.scale.set(0.95, 1.25, 0.65);
  pelvis.position.set(0.32, -0.05, 0.3);
  addTube(ctx, [new THREE.Vector3(0.42, -0.18, 0.2), new THREE.Vector3(0.62, -0.95, 0.14), new THREE.Vector3(0.58, -1.65, 0.08)], 0.085, pelvisMat, 'organs', 'kid-cortex');

  // Renal Artery & Vein
  addTube(ctx, [new THREE.Vector3(0.36, 0.2, 0.12), new THREE.Vector3(1.38, 0.24, 0.06)], 0.095, artMat, 'vessels');
  addTube(ctx, [new THREE.Vector3(0.38, 0.02, 0.24), new THREE.Vector3(1.38, -0.02, 0.22)], 0.11, veinMat, 'vessels');

  return { cam: new THREE.Vector3(0.6, 0.35, 3.8), target: new THREE.Vector3(0.15, 0, 0) };
}

function buildLiver(ctx: BuildContext): { cam: THREE.Vector3; target: THREE.Vector3 } {
  const liverMat = makeMat(ctx, 0x762f33, { roughness: 0.42 });
  const gallMat = makeMat(ctx, 0x5d8d59, { roughness: 0.4 });
  const ligMat = makeMat(ctx, 0xe8dfd3, { roughness: 0.55 });
  const veinMat = makeMat(ctx, 0x456b99, { roughness: 0.42 });

  const rightLobe = deformOrganic(new THREE.SphereGeometry(0.92, 28, 22), 0.04, 2.5);
  rightLobe.scale(1.18, 0.86, 0.72);
  addMesh(ctx, rightLobe, liverMat, 'organs', 'liv-right').position.set(-0.42, 0.06, 0);

  const leftLobe = deformOrganic(new THREE.SphereGeometry(0.68, 24, 20), 0.04, 2.8);
  leftLobe.scale(1.05, 0.65, 0.58);
  addMesh(ctx, leftLobe, liverMat, 'organs', 'liv-right').position.set(0.66, 0.22, 0.04);

  // Falciform ligament
  const lig = addMesh(ctx, new THREE.BoxGeometry(0.06, 1.0, 0.44), ligMat, 'organs', 'liv-right');
  lig.position.set(0.18, 0.12, 0.36);
  lig.rotation.z = 0.22;

  // Gallbladder peeking inferiorly
  const gb = addMesh(ctx, new THREE.CapsuleGeometry(0.14, 0.28, 10, 14), gallMat, 'organs', 'liv-right');
  gb.position.set(-0.42, -0.62, 0.36);
  gb.rotation.z = -0.3;

  // Portal vein & IVC
  addTube(ctx, [new THREE.Vector3(-0.08, 0.96, -0.24), new THREE.Vector3(-0.08, -0.82, -0.36)], 0.13, veinMat, 'vessels');

  return { cam: new THREE.Vector3(0.35, 0.38, 4.1), target: new THREE.Vector3(0, 0, 0) };
}

function buildStomach(ctx: BuildContext): { cam: THREE.Vector3; target: THREE.Vector3 } {
  const stomMat = makeMat(ctx, 0xbc646a, { roughness: 0.48 });
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 1.38, 0),
    new THREE.Vector3(-0.28, 0.85, 0),
    new THREE.Vector3(-0.55, 0.45, 0.06),
    new THREE.Vector3(-0.42, -0.35, 0.12),
    new THREE.Vector3(0.24, -0.68, 0.08),
    new THREE.Vector3(0.76, -0.36, 0.02),
    new THREE.Vector3(1.16, -0.18, -0.04),
  ]);
  const geo = new THREE.TubeGeometry(curve, 44, 0.34, 18, false);
  // Modulate radius along curve for J-shaped fundus -> body -> narrow pylorus
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  const cPt = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const ringIdx = Math.floor(i / 19);
    const t = ringIdx / 44;
    curve.getPointAt(Math.min(1, t), cPt);
    v.fromBufferAttribute(pos, i).sub(cPt);
    const scale = t < 0.16 ? 0.38 : t < 0.56 ? 1.05 + Math.sin(t * Math.PI) * 0.42 : t < 0.84 ? 0.72 : 0.42;
    v.multiplyScalar(scale).add(cPt);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  addMesh(ctx, geo, stomMat, 'organs', 'stom-body');

  // Fundus dome cap
  addMesh(ctx, new THREE.SphereGeometry(0.46, 20, 16), stomMat, 'organs', 'stom-body').position.set(-0.62, 0.66, 0.04);

  return { cam: new THREE.Vector3(0.2, 0.28, 3.8), target: new THREE.Vector3(0.1, 0.1, 0) };
}

function buildEye(ctx: BuildContext): { cam: THREE.Vector3; target: THREE.Vector3 } {
  const scleraMat = makeMat(ctx, 0xedeae4, { roughness: 0.3, transparent: true, opacity: 0.88 });
  const corneaMat = makeMat(ctx, 0xcbe8f6, { roughness: 0.12, transparent: true, opacity: 0.45 });
  const irisMat = makeMat(ctx, 0x4e6e58, { roughness: 0.38 });
  const pupilMat = makeMat(ctx, 0x101014, { roughness: 0.1 });
  const retinaMat = makeMat(ctx, 0xd46a4e, { roughness: 0.5, side: THREE.DoubleSide });
  const nerveMat = makeMat(ctx, 0xe4c574, { roughness: 0.45 });

  // Sclera outer globe (cutaway slightly open to show retina)
  const sclera = new THREE.SphereGeometry(1.0, 32, 24, 0, Math.PI * 1.55);
  addMesh(ctx, sclera, scleraMat, 'organs').rotation.y = -Math.PI * 0.22;

  // Inner Retina lining
  const retina = new THREE.SphereGeometry(0.88, 28, 20, 0, Math.PI * 1.45);
  addMesh(ctx, retina, retinaMat, 'nerves', 'eye-retina').rotation.y = -Math.PI * 0.2;

  // Cornea dome (+Z)
  addMesh(ctx, new THREE.SphereGeometry(0.56, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), corneaMat, 'organs')
    .rotation.x = Math.PI / 2;
  ctx.layerGroups.organs.children[ctx.layerGroups.organs.children.length - 1].position.set(0, 0, 0.72);

  // Iris & Pupil
  const iris = addMesh(ctx, new THREE.RingGeometry(0.18, 0.42, 28), irisMat, 'organs');
  iris.position.set(0, 0, 0.92);
  addMesh(ctx, new THREE.CircleGeometry(0.18, 24), pupilMat, 'organs').position.set(0, 0, 0.93);

  // Crystalline Lens
  const lens = addMesh(ctx, new THREE.SphereGeometry(0.32, 20, 14), corneaMat, 'organs');
  lens.scale.set(1, 1, 0.45);
  lens.position.set(0, 0, 0.55);

  // Optic Nerve (CN II)
  addTube(
    ctx,
    [new THREE.Vector3(0, 0, -0.95), new THREE.Vector3(-0.22, -0.1, -1.55), new THREE.Vector3(-0.45, -0.14, -2.0)],
    0.16,
    nerveMat,
    'nerves',
    'eye-retina'
  );

  return { cam: new THREE.Vector3(2.8, 0.95, 2.8), target: new THREE.Vector3(0, 0, -0.15) };
}

function buildEar(ctx: BuildContext): { cam: THREE.Vector3; target: THREE.Vector3 } {
  const skinMat = makeMat(ctx, 0xd4a48d, { roughness: 0.62 });
  const boneMat = makeMat(ctx, 0xe5dccb, { roughness: 0.48 });
  const innerMat = makeMat(ctx, 0xb8707c, { roughness: 0.42 });
  const nerveMat = makeMat(ctx, 0xe2c36b, { roughness: 0.4 });

  // Outer Pinna
  const pinna = addMesh(ctx, new THREE.TorusGeometry(0.46, 0.14, 14, 24, Math.PI * 1.45), skinMat, 'organs');
  pinna.position.set(-1.32, 0.18, 0);
  pinna.scale.set(0.68, 1.32, 0.6);
  pinna.rotation.y = Math.PI * 0.44;
  // External Auditory Canal
  const canal = addMesh(ctx, new THREE.CylinderGeometry(0.16, 0.18, 1.15, 18), skinMat, 'organs');
  canal.rotation.z = Math.PI / 2;
  canal.position.set(-0.74, 0, 0);
  // Tympanic membrane
  const drum = addMesh(ctx, new THREE.CylinderGeometry(0.24, 0.24, 0.04, 22), makeMat(ctx, 0xe8ded0, { transparent: true, opacity: 0.72 }), 'organs');
  drum.rotation.z = Math.PI / 2 + 0.35;
  drum.position.set(-0.15, 0, 0);
  // Ossicles (Malleus, Incus, Stapes)
  addMesh(ctx, new THREE.CapsuleGeometry(0.045, 0.26, 6, 8), boneMat, 'bones').position.set(0.02, 0.1, 0);
  addMesh(ctx, new THREE.BoxGeometry(0.14, 0.18, 0.08), boneMat, 'bones').position.set(0.18, 0.14, 0);
  addMesh(ctx, new THREE.TorusGeometry(0.06, 0.02, 8, 12), boneMat, 'bones').position.set(0.32, 0.08, 0);
  // Semicircular canals
  for (let i = 0; i < 3; i++) {
    const loop = addMesh(ctx, new THREE.TorusGeometry(0.24, 0.042, 10, 22), innerMat, 'organs', 'ear-cochlea');
    loop.position.set(0.62, 0.28, 0);
    if (i === 0) loop.rotation.x = 0.2;
    if (i === 1) loop.rotation.y = Math.PI / 2;
    if (i === 2) loop.rotation.x = Math.PI / 2;
  }
  // Spiral Cochlea
  const spiralPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 34; i++) {
    const t = i / 34;
    const ang = t * Math.PI * 5.2;
    const r = 0.34 * (1 - t * 0.72);
    spiralPts.push(new THREE.Vector3(0.95 + Math.cos(ang) * r, -0.18 + Math.sin(ang) * r, t * 0.28));
  }
  addTube(ctx, spiralPts, 0.068, innerMat, 'organs', 'ear-cochlea', 44, 10);
  // CN VIII Vestibulocochlear Nerve
  addTube(ctx, [new THREE.Vector3(0.95, -0.12, 0.1), new THREE.Vector3(1.68, -0.1, -0.05)], 0.085, nerveMat, 'nerves', 'ear-cochlea');

  return { cam: new THREE.Vector3(0.2, 0.75, 4.4), target: new THREE.Vector3(0, 0, 0) };
}

function buildSpinalCord(ctx: BuildContext): { cam: THREE.Vector3; target: THREE.Vector3 } {
  const nerveMat = makeMat(ctx, 0xe2c36b, { roughness: 0.42 });
  const boneMat = makeMat(ctx, 0xe0d8c6, { roughness: 0.62, transparent: true, opacity: 0.65 });

  // Main Cord terminating at L1–L2 conus medullaris
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.85, 0),
    new THREE.Vector3(0, 1.0, -0.12),
    new THREE.Vector3(0, 0.15, 0.06),
    new THREE.Vector3(0, -0.45, 0.04),
  ]);
  addMesh(ctx, new THREE.TubeGeometry(cordCurve, 32, 0.14, 14, false), nerveMat, 'nerves', 'sc-lumbar');

  // Vertebral ring landmarks
  for (let i = 0; i < 14; i++) {
    const y = 1.75 - i * 0.23;
    const z = Math.sin(i * 0.48) * 0.08;
    const vert = addMesh(ctx, new THREE.TorusGeometry(0.26, 0.058, 10, 18), boneMat, 'bones');
    vert.rotation.x = Math.PI / 2;
    vert.position.set(0, y, z);
  }

  // Paired spinal nerve roots
  for (let i = 0; i < 12; i++) {
    const y = 1.68 - i * 0.19;
    for (const side of [-1, 1]) {
      addTube(
        ctx,
        [new THREE.Vector3(side * 0.12, y, 0), new THREE.Vector3(side * 0.56, y - 0.14, 0.06)],
        0.024,
        nerveMat,
        'nerves',
        'sc-lumbar'
      );
    }
  }

  // Cauda Equina (descending bundle below L2!)
  for (let i = -3; i <= 3; i++) {
    addTube(
      ctx,
      [
        new THREE.Vector3(i * 0.026, -0.4, 0.04),
        new THREE.Vector3(i * 0.06, -1.05, 0.02),
        new THREE.Vector3(i * 0.095, -1.68, -0.02),
      ],
      0.022,
      nerveMat,
      'nerves',
      'sc-lumbar'
    );
  }

  return { cam: new THREE.Vector3(2.2, 0.4, 4.3), target: new THREE.Vector3(0, 0.05, 0) };
}

function buildIntegumentary(ctx: BuildContext): { cam: THREE.Vector3; target: THREE.Vector3 } {
  const epiMat = makeMat(ctx, 0xcf957a, { roughness: 0.65 });
  const dermisMat = makeMat(ctx, 0xb86d6d, { roughness: 0.6 });
  const hypoMat = makeMat(ctx, 0xe3bf6d, { roughness: 0.7 });
  const hairMat = makeMat(ctx, 0x2a1f1b, { roughness: 0.55 });
  const artMat = makeMat(ctx, 0xc83c49, { roughness: 0.35 });
  const veinMat = makeMat(ctx, 0x4b74a6, { roughness: 0.35 });
  const nerveMat = makeMat(ctx, 0xe8ce73, { roughness: 0.4 });

  // Epidermis
  addMesh(ctx, new THREE.BoxGeometry(2.6, 0.28, 1.8), epiMat, 'skin', 'skin-dermis').position.set(0, 0.85, 0);
  // Dermis (True skin)
  addMesh(ctx, new THREE.BoxGeometry(2.6, 0.92, 1.8), dermisMat, 'skin', 'skin-dermis').position.set(0, 0.25, 0);
  // Hypodermis (Subcutaneous adipose lobules)
  addMesh(ctx, new THREE.BoxGeometry(2.6, 0.68, 1.8), hypoMat, 'skin', 'skin-dermis').position.set(0, -0.55, 0);

  // Hair shafts & follicles
  for (const hx of [-0.65, 0.2, 0.8]) {
    addTube(
      ctx,
      [new THREE.Vector3(hx, -0.15, 0.15), new THREE.Vector3(hx + 0.12, 0.98, 0.15), new THREE.Vector3(hx + 0.26, 1.56, 0.15)],
      0.036,
      hairMat,
      'skin'
    );
  }
  // Dermal capillary loop bed
  addTube(
    ctx,
    [new THREE.Vector3(-1.18, -0.35, 0.92), new THREE.Vector3(-0.35, 0.35, 0.92), new THREE.Vector3(0.45, 0.4, 0.92), new THREE.Vector3(1.18, -0.25, 0.92)],
    0.035,
    artMat,
    'vessels',
    'skin-dermis'
  );
  addTube(
    ctx,
    [new THREE.Vector3(-1.18, -0.45, 0.92), new THREE.Vector3(-0.2, 0.22, 0.92), new THREE.Vector3(0.55, 0.26, 0.92), new THREE.Vector3(1.18, -0.38, 0.92)],
    0.032,
    veinMat,
    'vessels',
    'skin-dermis'
  );
  // Sensory nerve fibers
  addTube(
    ctx,
    [new THREE.Vector3(-0.7, -0.82, 0.92), new THREE.Vector3(-0.65, 0.12, 0.92), new THREE.Vector3(-0.55, 0.72, 0.92)],
    0.022,
    nerveMat,
    'nerves',
    'skin-dermis'
  );

  return { cam: new THREE.Vector3(2.4, 1.2, 3.8), target: new THREE.Vector3(0, 0.1, 0) };
}

// ============================================================
// PUBLIC FACTORY
// ============================================================
export function buildAnatomyModel(
  builderKey: AnatomyBuilderKey,
  maxAnisotropy = 1
): BuiltAnatomyModel {
  const ctx = createCtx(maxAnisotropy);
  let frame = { cam: new THREE.Vector3(0, 0.4, 4.5), target: new THREE.Vector3(0, 0, 0) };

  switch (builderKey) {
    case 'heart':
      frame = buildHeart(ctx);
      break;
    case 'brain':
      frame = buildBrain(ctx);
      break;
    case 'body-skeleton':
      frame = buildFullBodyRig(ctx, 'skeleton');
      break;
    case 'body-muscular':
      frame = buildFullBodyRig(ctx, 'muscular');
      break;
    case 'body-nervous':
      frame = buildFullBodyRig(ctx, 'nervous');
      break;
    case 'body-circulatory':
      frame = buildFullBodyRig(ctx, 'circulatory');
      break;
    case 'digestive':
      frame = buildFullBodyRig(ctx, 'digestive');
      break;
    case 'urinary':
      frame = buildFullBodyRig(ctx, 'urinary');
      break;
    case 'reproductive':
      frame = buildFullBodyRig(ctx, 'reproductive');
      break;
    case 'endocrine':
      frame = buildFullBodyRig(ctx, 'endocrine');
      break;
    case 'lymphatic':
      frame = buildFullBodyRig(ctx, 'lymphatic');
      break;
    case 'lungs':
      frame = buildLungs(ctx, false);
      break;
    case 'respiratory':
      frame = buildLungs(ctx, true);
      break;
    case 'kidney':
      frame = buildKidney(ctx);
      break;
    case 'liver':
      frame = buildLiver(ctx);
      break;
    case 'stomach':
      frame = buildStomach(ctx);
      break;
    case 'eye':
      frame = buildEye(ctx);
      break;
    case 'ear':
      frame = buildEar(ctx);
      break;
    case 'spinal-cord':
      frame = buildSpinalCord(ctx);
      break;
    case 'integumentary':
      frame = buildIntegumentary(ctx);
      break;
    default:
      frame = buildHeart(ctx);
      break;
  }

  // Center softly above ground plane
  const box = new THREE.Box3().setFromObject(ctx.root);
  if (isFinite(box.min.y)) {
    const center = box.getCenter(new THREE.Vector3());
    ctx.root.position.sub(center);
    frame.target.set(0, 0, 0);
  }

  return {
    group: ctx.root,
    layerGroups: ctx.layerGroups,
    partMeshes: ctx.partMeshes,
    allPickableMeshes: ctx.allPickableMeshes,
    flowTracks: ctx.flowTracks,
    beatTargets: ctx.beatTargets,
    defaultCameraPos: frame.cam,
    defaultTarget: frame.target,
    dispose: () => {
      for (const g of ctx.geometries) g.dispose();
      for (const m of ctx.materials) m.dispose();
      for (const t of ctx.textures) t.dispose();
    },
  };
}
