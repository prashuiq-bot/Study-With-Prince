import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Droplets,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
} from 'lucide-react';
import {
  ANATOMY_LAYERS,
  type AnatomyLayerId,
  type AnatomyModelDef,
} from '../shared/anatomyData.ts';
import { buildAnatomyModel, type BuiltAnatomyModel } from '../lib/anatomyBuilder.ts';

type CameraPreset = 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom' | 'reset';

interface AnatomyViewportProps {
  model: AnatomyModelDef;
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  activeLayers: Record<AnatomyLayerId, boolean>;
  onToggleLayer: (layerId: AnatomyLayerId) => void;
  showBloodFlow: boolean;
  onToggleBloodFlow: () => void;
  showHeartbeat: boolean;
  onToggleHeartbeat: () => void;
  compact?: boolean;
  hideLayerDock?: boolean;
}

const HIGHLIGHT_EMISSIVE = 0x1e88e5;

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoft = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return isSoft;
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0,0,0,0.62)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

function disposeGltfTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if (m) m.dispose();
      }
    }
  });
}

export function AnatomyViewport({
  model,
  selectedPartId,
  onSelectPart,
  activeLayers,
  onToggleLayer,
  showBloodFlow,
  onToggleBloodFlow,
  showHeartbeat,
  onToggleHeartbeat,
  compact = false,
  hideLayerDock = false,
}: AnatomyViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [dockOpen, setDockOpen] = useState(!compact);
  const [showLayersRow, setShowLayersRow] = useState(false);
  const [modelNotice, setModelNotice] = useState<string>('');
  const [isLoadingExternal, setIsLoadingExternal] = useState(false);

  // Refs synced to imperative Three.js scene without re-mounting WebGL
  const onSelectPartRef = useRef(onSelectPart);
  onSelectPartRef.current = onSelectPart;
  const activeLayersRef = useRef(activeLayers);
  activeLayersRef.current = activeLayers;
  const selectedPartIdRef = useRef(selectedPartId);
  selectedPartIdRef.current = selectedPartId;
  const showBloodFlowRef = useRef(showBloodFlow);
  showBloodFlowRef.current = showBloodFlow;
  const showHeartbeatRef = useRef(showHeartbeat);
  showHeartbeatRef.current = showHeartbeat;

  // Imperative scene API ref
  const apiRef = useRef<{
    setPreset: (preset: CameraPreset) => void;
    syncLayers: (layers: Record<AnatomyLayerId, boolean>) => void;
    syncHighlight: (partId: string | null) => void;
    syncMotionState: () => void;
    requestRender: () => void;
  } | null>(null);

  // Initialize WebGL context once per component mount
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(240, mount.clientWidth || 640);
    const height = Math.max(240, mount.clientHeight || 420);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0b0f);
    scene.fog = new THREE.Fog(0x0b0b0f, 9.5, 22);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 0.5, 4.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.enableRotate = true;
    controls.minDistance = 1.4;
    controls.maxDistance = 11.5;

    // 3-point warm/cool lighting with subtle dark-red rim accent
    const hemi = new THREE.HemisphereLight(0xcdd6f4, 0x1b1216, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1e6, 1.9);
    keyLight.position.set(4.5, 6.2, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.radius = 3;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xb8c7e0, 0.72);
    fillLight.position.set(-4.5, 2.0, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xc96976, 0.85);
    rimLight.position.set(-1.5, 3.6, -5.2);
    scene.add(rimLight);

    // Subtle ground contact shadow plane
    const shadowTex = createContactShadowTexture();
    const shadowPlaneGeo = new THREE.PlaneGeometry(4.4, 4.4);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.0;
    scene.add(shadowPlane);

    const modelHolder = new THREE.Group();
    scene.add(modelHolder);

    // Pre-allocated math helpers outside render loop
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const tempVec = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();
    let isTransitioning = false;
    let disposed = false;
    let rafId = 0;
    let pendingTimeout: number | null = null;
    let renderScheduled = false;
    let loopRunning = false;

    const currentState: {
      built: BuiltAnatomyModel | null;
      gltfRoot: THREE.Object3D | null;
      defaultCam: THREE.Vector3;
      defaultTarget: THREE.Vector3;
      flowTime: number;
    } = {
      built: null,
      gltfRoot: null,
      defaultCam: new THREE.Vector3(0, 0.5, 4.5),
      defaultTarget: new THREE.Vector3(0, 0, 0),
      flowTime: 0,
    };

    let lastTick = performance.now();

    const applyHighlight = (partId: string | null) => {
      if (!currentState.built) return;
      for (const mesh of currentState.built.allPickableMeshes) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (!mat || !('emissive' in mat)) continue;
        const isSelected = Boolean(partId && mesh.userData.partId === partId);
        if (isSelected) {
          mat.emissive.setHex(HIGHLIGHT_EMISSIVE);
          mat.emissiveIntensity = 0.62;
        } else {
          mat.emissive.setHex(mat.userData.baseEmissive ?? 0x000000);
          mat.emissiveIntensity = mat.userData.baseEmissiveIntensity ?? 0;
        }
      }
    };

    const applyLayers = (layers: Record<AnatomyLayerId, boolean>) => {
      if (!currentState.built) return;
      (Object.keys(currentState.built.layerGroups) as AnatomyLayerId[]).forEach((lid) => {
        currentState.built!.layerGroups[lid].visible = Boolean(layers[lid]);
      });
    };

    const needsContinuousLoop = () => {
      if (isTransitioning) return true;
      const b = currentState.built;
      if (!b) return false;
      if (showBloodFlowRef.current && b.flowTracks.length > 0) return true;
      if (showHeartbeatRef.current && b.beatTargets.length > 0) return true;
      return false;
    };

    const afterDraw = (cb: () => void) => {
      if (!isSoftwareGl) {
        rafId = window.requestAnimationFrame(cb);
        return;
      }
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (fence) gl.deleteSync(fence);
            return;
          }
          if (!fence) {
            pendingTimeout = window.setTimeout(cb, 80);
            return;
          }
          const status = gl.clientWaitSync(fence, 0, 0);
          if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED || status === gl.WAIT_FAILED) {
            gl.deleteSync(fence);
            pendingTimeout = window.setTimeout(cb, 80);
          } else {
            pendingTimeout = window.setTimeout(poll, 16);
          }
        };
        pendingTimeout = window.setTimeout(poll, 16);
      } else {
        pendingTimeout = window.setTimeout(cb, 80);
      }
    };

    const stepScene = (dt: number) => {
      if (isTransitioning) {
        const lambda = isSoftwareGl ? 18 : 7.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredCamPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredCamPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredCamPos.z, lambda, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, lambda, dt);
        if (
          camera.position.distanceTo(desiredCamPos) < 0.025 &&
          controls.target.distanceTo(desiredTarget) < 0.025
        ) {
          camera.position.copy(desiredCamPos);
          controls.target.copy(desiredTarget);
          isTransitioning = false;
        }
      }

      const b = currentState.built;
      if (b) {
        // Animated blood flow particles
        if (b.flowTracks.length > 0) {
          if (showBloodFlowRef.current) {
            currentState.flowTime += dt;
          }
          for (const track of b.flowTracks) {
            track.particles.forEach((p, idx) => {
              p.visible = showBloodFlowRef.current && Boolean(activeLayersRef.current.vessels);
              if (p.visible) {
                const u = (track.offsets[idx] + currentState.flowTime * track.speed) % 1;
                track.curve.getPointAt(u, tempVec);
                p.position.copy(tempVec);
              }
            });
          }
        }
        // Subtle physiological heartbeat lub-dub
        if (b.beatTargets.length > 0) {
          if (showHeartbeatRef.current) {
            const beatCycle = (performance.now() * 0.001 * 1.25) % 1; // ~75 bpm
            const lub = Math.exp(-Math.pow((beatCycle - 0.14) / 0.055, 2));
            const dub = 0.58 * Math.exp(-Math.pow((beatCycle - 0.34) / 0.06, 2));
            const pulse = lub + dub;
            for (const bt of b.beatTargets) {
              const s = 1 + pulse * bt.amp;
              bt.object.scale.set(bt.baseScale.x * s, bt.baseScale.y * s, bt.baseScale.z * s);
            }
          } else {
            for (const bt of b.beatTargets) {
              bt.object.scale.copy(bt.baseScale);
            }
          }
        }
      }

      controls.update();
    };

    const drawOnce = () => {
      renderScheduled = false;
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTick) / 1000));
      lastTick = now;
      stepScene(dt);
      renderer.render(scene, camera);

      if (needsContinuousLoop()) {
        loopRunning = true;
        afterDraw(drawOnce);
      } else {
        loopRunning = false;
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (loopRunning) return;
      if (renderScheduled) return;
      renderScheduled = true;
      rafId = window.requestAnimationFrame(drawOnce);
    };

    controls.addEventListener('start', () => {
      isTransitioning = false;
    });
    controls.addEventListener('change', requestRender);

    const setPreset = (preset: CameraPreset) => {
      const dist = currentState.defaultCam.length();
      desiredTarget.copy(currentState.defaultTarget);
      switch (preset) {
        case 'front':
          desiredCamPos.set(0, 0.25, dist);
          break;
        case 'back':
          desiredCamPos.set(0, 0.25, -dist);
          break;
        case 'left':
          desiredCamPos.set(-dist, 0.25, 0);
          break;
        case 'right':
          desiredCamPos.set(dist, 0.25, 0);
          break;
        case 'top':
          desiredCamPos.set(0, dist * 0.98, 0.25);
          break;
        case 'bottom':
          desiredCamPos.set(0, -dist * 0.95, 0.35);
          break;
        case 'reset':
        default:
          desiredCamPos.copy(currentState.defaultCam);
          break;
      }
      isTransitioning = true;
      requestRender();
    };

    // Pointer tap/click picking (ignore drags > 6px)
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      if (Math.hypot(dx, dy) > 6) return;
      if (!currentState.built) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const visibleMeshes = currentState.built.allPickableMeshes.filter((m) => {
        const lid = m.userData.layer as AnatomyLayerId | undefined;
        return m.visible && (!lid || currentState.built!.layerGroups[lid].visible);
      });
      const hits = raycaster.intersectObjects(visibleMeshes, false);
      const hitWithPart = hits.find((h) => typeof h.object.userData.partId === 'string');
      if (hitWithPart) {
        onSelectPartRef.current(String(hitWithPart.object.userData.partId));
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize observer
    const handleResize = () => {
      if (disposed || !mount) return;
      const w = Math.max(240, mount.clientWidth);
      const h = Math.max(220, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(mount);

    // Handle context loss gracefully
    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      loopRunning = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    apiRef.current = {
      setPreset,
      syncLayers: (layers) => {
        applyLayers(layers);
        requestRender();
      },
      syncHighlight: (partId) => {
        applyHighlight(partId);
        requestRender();
      },
      syncMotionState: () => {
        requestRender();
      },
      requestRender,
    };

    // Store loader hook inside mount element dataset via closure reference
    (mount as HTMLDivElement & { __swpLoadModel?: (m: AnatomyModelDef) => void }).__swpLoadModel = (
      targetModel: AnatomyModelDef
    ) => {
      // Clear previous model cleanly
      if (currentState.built) {
        modelHolder.remove(currentState.built.group);
        currentState.built.dispose();
        currentState.built = null;
      }
      if (currentState.gltfRoot) {
        modelHolder.remove(currentState.gltfRoot);
        disposeGltfTree(currentState.gltfRoot);
        currentState.gltfRoot = null;
      }
      setModelNotice('');

      const installProcedural = (notice?: string) => {
        if (disposed) return;
        const built = buildAnatomyModel(targetModel.builderKey, renderer.capabilities.getMaxAnisotropy());
        currentState.built = built;
        modelHolder.add(built.group);

        const bBox = new THREE.Box3().setFromObject(built.group);
        shadowPlane.position.y = isFinite(bBox.min.y) ? bBox.min.y - 0.14 : -1.8;

        currentState.defaultCam.copy(built.defaultCameraPos);
        currentState.defaultTarget.copy(built.defaultTarget);
        camera.position.copy(built.defaultCameraPos);
        controls.target.copy(built.defaultTarget);
        controls.update();

        applyLayers(activeLayersRef.current);
        applyHighlight(selectedPartIdRef.current);
        if (notice) setModelNotice(notice);
        requestRender();
      };

      if (targetModel.glbUrl && /^(\/|https?:\/\/)/i.test(targetModel.glbUrl.trim())) {
        setIsLoadingExternal(true);
        const loader = new GLTFLoader();
        loader.load(
          targetModel.glbUrl.trim(),
          (gltf) => {
            if (disposed) {
              disposeGltfTree(gltf.scene);
              return;
            }
            const box = new THREE.Box3().setFromObject(gltf.scene);
            const size = box.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z, 0.001);
            const scale = 3.0 / maxDim;
            gltf.scene.scale.setScalar(scale);
            const scaledBox = new THREE.Box3().setFromObject(gltf.scene);
            const center = scaledBox.getCenter(new THREE.Vector3());
            gltf.scene.position.sub(center);
            shadowPlane.position.y = scaledBox.min.y - center.y - 0.14;
            currentState.gltfRoot = gltf.scene;
            modelHolder.add(gltf.scene);
            currentState.defaultCam.set(0, 0.6, 4.6);
            currentState.defaultTarget.set(0, 0, 0);
            camera.position.copy(currentState.defaultCam);
            controls.target.copy(currentState.defaultTarget);
            controls.update();
            setIsLoadingExternal(false);
            setModelNotice('External GLB/GLTF asset loaded.');
            requestRender();
          },
          undefined,
          () => {
            setIsLoadingExternal(false);
            installProcedural('Custom GLB unavailable — showing built-in interactive 3D model.');
          }
        );
      } else {
        setIsLoadingExternal(false);
        installProcedural();
      }
    };

    // Load initial model right away
    (mount as HTMLDivElement & { __swpLoadModel?: (m: AnatomyModelDef) => void }).__swpLoadModel?.(model);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      if (pendingTimeout !== null) window.clearTimeout(pendingTimeout);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      if (currentState.built) {
        currentState.built.dispose();
      }
      if (currentState.gltfRoot) {
        disposeGltfTree(currentState.gltfRoot);
      }
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      apiRef.current = null;
    };
    // Mount WebGL canvas once; model updates run through __swpLoadModel
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swap model cleanly without re-creating WebGL context
  useEffect(() => {
    const mount = mountRef.current as (HTMLDivElement & { __swpLoadModel?: (m: AnatomyModelDef) => void }) | null;
    mount?.__swpLoadModel?.(model);
  }, [model.id, model.glbUrl]);

  // Sync layers, highlight, and blood-flow/heartbeat toggles without tearing down canvas
  useEffect(() => {
    apiRef.current?.syncLayers(activeLayers);
  }, [activeLayers]);

  useEffect(() => {
    apiRef.current?.syncHighlight(selectedPartId);
  }, [selectedPartId]);

  useEffect(() => {
    apiRef.current?.syncMotionState();
  }, [showBloodFlow, showHeartbeat]);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Fallback CSS expansion for sandboxed iframes blocking Fullscreen API
      setIsFullscreen((prev) => !prev);
    }
  };

  const presetButtons: Array<{ id: CameraPreset; label: string }> = [
    { id: 'front', label: 'Front' },
    { id: 'back', label: 'Back' },
    { id: 'left', label: 'Left' },
    { id: 'right', label: 'Right' },
    { id: 'top', label: 'Top' },
    { id: 'bottom', label: 'Bottom' },
  ];

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-3xl border border-[#1E4976] bg-[#071426] ${
        isFullscreen
          ? 'fixed inset-0 z-50 h-screen w-screen rounded-none'
          : compact
            ? 'h-[310px] sm:h-[360px]'
            : 'h-[400px] sm:h-[470px] lg:h-[520px]'
      }`}
    >
      {/* Dedicated empty mount point strictly owned by Three.js */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Top minimal overlay corner controls (no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
        <div className="pointer-events-auto rounded-xl bg-[#0B1E36]/92 border border-[#1E4976] px-3 py-1.5 max-w-[70%]">
          <p className="text-xs font-semibold text-white truncate">{model.name}</p>
          <p className="text-[11px] text-blue-200/80 truncate">
            {isLoadingExternal
              ? 'Loading 3D asset…'
              : modelNotice || 'Drag to rotate · Pinch/Scroll to zoom · Tap structure'}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => apiRef.current?.setPreset('reset')}
            title="Reset Camera"
            className="min-h-[36px] min-w-[36px] rounded-xl bg-[#0D2B52]/92 border border-[#1E4976] text-blue-100 hover:border-[#4F94DC] flex items-center justify-center transition-colors"
            aria-label="Reset camera"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            title={isFullscreen ? 'Exit Fullscreen' : 'Full-Screen 3D View'}
            className="min-h-[36px] min-w-[36px] rounded-xl bg-[#0D2B52]/92 border border-[#1E4976] text-blue-100 hover:border-[#4F94DC] flex items-center justify-center transition-colors"
            aria-label="Toggle full-screen 3D view"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock keeping center 3D model unobstructed */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-col items-center gap-2 pointer-events-none">
        {dockOpen && (
          <div className="pointer-events-auto w-full max-w-2xl rounded-2xl bg-[#0B1E36]/94 border border-[#1E4976] px-3 py-2.5 space-y-2">
            {/* Camera view presets */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {presetButtons.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => apiRef.current?.setPreset(b.id)}
                  className="min-h-[32px] px-2.5 rounded-lg bg-[#102948] border border-[#1E4976] hover:border-[#4F94DC] text-[11px] font-medium text-blue-50 whitespace-nowrap shrink-0 transition-colors"
                >
                  {b.label}
                </button>
              ))}

              {!hideLayerDock && (
                <button
                  type="button"
                  onClick={() => setShowLayersRow((p) => !p)}
                  className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                    showLayersRow
                      ? 'bg-[#1A5699] border-[#4F94DC] text-white blue-active-glow'
                      : 'bg-[#102948] border-[#1E4976] text-blue-50 hover:border-[#4F94DC]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Layers
                </button>
              )}

              {model.hasSpecialBloodFlow && (
                <button
                  type="button"
                  onClick={onToggleBloodFlow}
                  className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                    showBloodFlow
                      ? 'bg-[#1A5699] border-[#4F94DC] text-white blue-active-glow'
                      : 'bg-[#102948] border-[#1E4976] text-blue-100/90'
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  Blood Flow
                </button>
              )}

              {model.hasHeartbeat && (
                <button
                  type="button"
                  onClick={onToggleHeartbeat}
                  className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                    showHeartbeat
                      ? 'bg-[#1A5699] border-[#4F94DC] text-white blue-active-glow'
                      : 'bg-[#102948] border-[#1E4976] text-blue-100/90'
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  Heartbeat
                </button>
              )}
            </div>

            {/* Layer-by-layer toggles */}
            {!hideLayerDock && showLayersRow && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-[#1E3A5F]">
                {ANATOMY_LAYERS.map((layer) => {
                  const on = Boolean(activeLayers[layer.id]);
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => onToggleLayer(layer.id)}
                      className={`min-h-[30px] px-2.5 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                        on
                          ? 'bg-[#133156] border-[#4F94DC]/70 text-[#EAF3FF]'
                          : 'bg-[#09182B] border-[#1A3554] text-slate-400 line-through'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: layer.color, opacity: on ? 1 : 0.35 }}
                      />
                      {layer.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setDockOpen((p) => !p)}
          className="pointer-events-auto min-h-[26px] px-3 rounded-full bg-[#0B1E36]/92 border border-[#1E4976] text-[10px] font-semibold text-blue-100/90 inline-flex items-center gap-1 hover:border-[#4F94DC]"
        >
          {dockOpen ? (
            <>
              Hide Controls <ChevronDown className="w-3 h-3" />
            </>
          ) : (
            <>
              3D Controls <ChevronUp className="w-3 h-3" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
