import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { useOptionalCart } from "@/lib/cart";

export interface OnItemAddedContextValue {
  signal: number;
  notifyItemAdded: () => void;
}

/**
 * Global React context for triggering the 3D delivery drone cargo pulse
 * whenever an item is added to the cart.
 */
export const onItemAdded = createContext<OnItemAddedContextValue>({
  signal: 0,
  notifyItemAdded: () => {},
});

export function OnItemAddedProvider({ children }: { children: ReactNode }) {
  const [signal, setSignal] = useState(0);
  const notifyItemAdded = useCallback(() => {
    setSignal((prev) => prev + 1);
  }, []);
  const value = useMemo(() => ({ signal, notifyItemAdded }), [signal, notifyItemAdded]);
  return <onItemAdded.Provider value={value}>{children}</onItemAdded.Provider>;
}

export function useOnItemAdded() {
  return useContext(onItemAdded);
}

export interface PremiumDeliveryDrone3DProps {
  /** Reactive trigger state (incrementing counter, timestamp, or boolean pulse). */
  onItemAdded?: number | boolean;
  className?: string;
}

const BRAND_INDIGO_HEX = 0x4f46e5;
const NEON_EMERALD_HEX = 0x10b981;
const PULSE_DURATION_MS = 800;
const IDLE_EMISSIVE_INTENSITY = 0.55;
const ACTIVE_EMISSIVE_INTENSITY = 2.25;
const IDLE_LIGHT_INTENSITY = 1.1;
const ACTIVE_LIGHT_INTENSITY = 3.4;

export function PremiumDeliveryDrone3D({
  onItemAdded: onItemAddedProp,
  className = "",
}: PremiumDeliveryDrone3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const contextValue = useContext(onItemAdded);
  const cart = useOptionalCart();

  // Combine prop trigger, global context trigger, and cart item-added signal
  const propNumeric =
    typeof onItemAddedProp === "boolean"
      ? onItemAddedProp
        ? 1
        : 0
      : (onItemAddedProp ?? 0);
  const reactiveTrigger = propNumeric + contextValue.signal + (cart?.itemAddedSignal ?? 0);

  const [isPulsing, setIsPulsing] = useState(false);

  // Refs read inside the WebGL animation frame loop without recreating the scene
  const triggerStateRef = useRef<{
    state: "idle" | "active" | "returning";
    startMs: number;
  }>({
    state: "idle",
    startMs: 0,
  });
  const mountedTriggerRef = useRef<number | null>(null);
  const pulseTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (mountedTriggerRef.current === null) {
      mountedTriggerRef.current = reactiveTrigger;
      return;
    }
    if (reactiveTrigger !== mountedTriggerRef.current && reactiveTrigger > 0) {
      mountedTriggerRef.current = reactiveTrigger;
      triggerStateRef.current.state = "active";
      triggerStateRef.current.startMs = performance.now();
      setIsPulsing(true);
      if (pulseTimeoutRef.current !== null) {
        window.clearTimeout(pulseTimeoutRef.current);
      }
      pulseTimeoutRef.current = window.setTimeout(() => {
        setIsPulsing(false);
        pulseTimeoutRef.current = null;
      }, PULSE_DURATION_MS + 250);
    }
  }, [reactiveTrigger]);

  useEffect(() => {
    return () => {
      if (pulseTimeoutRef.current !== null) {
        window.clearTimeout(pulseTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
    camera.position.set(0, 1.05, 4.35);
    camera.lookAt(0, -0.05, 0);

    // Pre-allocated color instances (zero per-frame allocations)
    const idleColor = new THREE.Color(BRAND_INDIGO_HEX);
    const emeraldColor = new THREE.Color(NEON_EMERALD_HEX);
    const idleSheen = new THREE.Color(0x818cf8);
    const emeraldSheen = new THREE.Color(0x6ee7b7);

    // Track disposable resources cleanly to prevent WebGL memory leaks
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

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xe0e7ff, 1.25);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(2.5, 4.2, 3.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-3.2, 1.5, -2.5);
    scene.add(rimLight);

    const cargoGlowLight = new THREE.PointLight(BRAND_INDIGO_HEX, IDLE_LIGHT_INTENSITY, 4.5);
    cargoGlowLight.position.set(0, -0.45, 0.45);
    scene.add(cargoGlowLight);

    // Drone root assembly
    const droneGroup = new THREE.Group();
    scene.add(droneGroup);

    // Materials
    const chassisMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        roughness: 0.28,
        metalness: 0.65,
        clearcoat: 0.85,
        clearcoatRoughness: 0.15,
      }),
    );

    const trimMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.4,
        metalness: 0.7,
      }),
    );

    const visorMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.1,
        roughness: 0.15,
        metalness: 0.2,
      }),
    );

    const rotorBladeMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xe2e8f0,
        transparent: true,
        opacity: 0.72,
        roughness: 0.2,
        metalness: 0.3,
      }),
    );

    const ductMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.35,
        metalness: 0.6,
      }),
    );

    // Cargo mesh material with clearcoat + dynamic emissive transition
    const cargoMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: idleColor.clone(),
        emissive: idleColor.clone(),
        emissiveIntensity: IDLE_EMISSIVE_INTENSITY,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        roughness: 0.18,
        metalness: 0.22,
        sheen: 0.9,
        sheenColor: idleSheen.clone(),
        reflectivity: 0.95,
      }),
    );

    // Main aerodynamic fuselage
    const bodyGeo = trackGeo(new THREE.BoxGeometry(0.95, 0.24, 1.15));
    const bodyMesh = new THREE.Mesh(bodyGeo, chassisMat);
    bodyMesh.position.y = 0.12;
    droneGroup.add(bodyMesh);

    const canopyGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.42, 0.16, 6));
    const canopyMesh = new THREE.Mesh(canopyGeo, trimMat);
    canopyMesh.position.set(0, 0.28, 0.04);
    canopyMesh.rotation.y = Math.PI / 6;
    droneGroup.add(canopyMesh);

    // Front visor LED
    const visorGeo = trackGeo(new THREE.BoxGeometry(0.56, 0.08, 0.06));
    const visorMesh = new THREE.Mesh(visorGeo, visorMat);
    visorMesh.position.set(0, 0.12, 0.58);
    droneGroup.add(visorMesh);

    // Suspended Cargo Pod Mesh
    const cargoGeo = trackGeo(new THREE.BoxGeometry(0.68, 0.42, 0.74));
    const cargoMesh = new THREE.Mesh(cargoGeo, cargoMat);
    cargoMesh.position.set(0, -0.24, 0);
    droneGroup.add(cargoMesh);

    // Cargo retention clasps
    const strapGeo = trackGeo(new THREE.BoxGeometry(0.72, 0.06, 0.12));
    const strapFront = new THREE.Mesh(strapGeo, trimMat);
    strapFront.position.set(0, -0.06, 0.2);
    const strapBack = new THREE.Mesh(strapGeo, trimMat);
    strapBack.position.set(0, -0.06, -0.2);
    droneGroup.add(strapFront, strapBack);

    // 4 Rotor Arms + Ducts + Spinning Blades
    const armGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 1.15, 10));
    const ductGeo = trackGeo(new THREE.TorusGeometry(0.36, 0.032, 10, 28));
    const hubGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 0.09, 12));
    const bladeGeo = trackGeo(new THREE.BoxGeometry(0.62, 0.015, 0.075));

    const rotors: THREE.Group[] = [];
    const armOffsets: [number, number][] = [
      [0.82, 0.76],
      [-0.82, 0.76],
      [0.82, -0.76],
      [-0.82, -0.76],
    ];

    for (const [ax, az] of armOffsets) {
      const arm = new THREE.Mesh(armGeo, trimMat);
      arm.position.set(ax * 0.5, 0.16, az * 0.5);
      arm.rotation.z = Math.PI / 2;
      arm.rotation.y = Math.atan2(az, ax);
      droneGroup.add(arm);

      const duct = new THREE.Mesh(ductGeo, ductMat);
      duct.position.set(ax, 0.22, az);
      duct.rotation.x = Math.PI / 2;
      droneGroup.add(duct);

      const hub = new THREE.Mesh(hubGeo, chassisMat);
      hub.position.set(ax, 0.22, az);
      droneGroup.add(hub);

      const rotorGroup = new THREE.Group();
      rotorGroup.position.set(ax, 0.24, az);

      const bladeA = new THREE.Mesh(bladeGeo, rotorBladeMat);
      const bladeB = new THREE.Mesh(bladeGeo, rotorBladeMat);
      bladeB.rotation.y = Math.PI / 2;
      rotorGroup.add(bladeA, bladeB);

      droneGroup.add(rotorGroup);
      rotors.push(rotorGroup);
    }

    // Subtle ground glow shadow ring beneath drone
    const shadowRingGeo = trackGeo(new THREE.RingGeometry(0.35, 0.92, 32));
    const shadowRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: BRAND_INDIGO_HEX,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const shadowRing = new THREE.Mesh(shadowRingGeo, shadowRingMat);
    shadowRing.rotation.x = -Math.PI / 2;
    shadowRing.position.y = -0.85;
    scene.add(shadowRing);

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    // Interactive pointer tilt
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const onPointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    // Decaying animation state variables (no per-frame allocations)
    let rafId = 0;
    let prevTime = performance.now();
    const startTime = prevTime;
    let boostFactor = 0;
    let rotorPhase = 0;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      const elapsed = (now - startTime) / 1000;
      prevTime = now;

      // Reactive cargo clearcoat emissive color state handler
      const trigger = triggerStateRef.current;
      if (trigger.state !== "idle") {
        const pulseAgeMs = now - trigger.startMs;
        if (pulseAgeMs < PULSE_DURATION_MS) {
          trigger.state = "active";
          const rampAlpha = 1 - Math.exp(-32 * dt);
          cargoMat.emissive.lerp(emeraldColor, rampAlpha);
          cargoMat.color.lerp(emeraldColor, rampAlpha);
          cargoMat.sheenColor.lerp(emeraldSheen, rampAlpha);
          cargoMat.emissiveIntensity +=
            (ACTIVE_EMISSIVE_INTENSITY - cargoMat.emissiveIntensity) * rampAlpha;

          cargoGlowLight.color.lerp(emeraldColor, rampAlpha);
          cargoGlowLight.intensity +=
            (ACTIVE_LIGHT_INTENSITY - cargoGlowLight.intensity) * rampAlpha;

          shadowRingMat.color.lerp(emeraldColor, rampAlpha);
          shadowRingMat.opacity += (0.48 - shadowRingMat.opacity) * rampAlpha;
          boostFactor += (1 - boostFactor) * rampAlpha;
        } else {
          trigger.state = "returning";
          const decayAlpha = 1 - Math.exp(-5.2 * dt);
          cargoMat.emissive.lerp(idleColor, decayAlpha);
          cargoMat.color.lerp(idleColor, decayAlpha);
          cargoMat.sheenColor.lerp(idleSheen, decayAlpha);
          cargoMat.emissiveIntensity +=
            (IDLE_EMISSIVE_INTENSITY - cargoMat.emissiveIntensity) * decayAlpha;

          cargoGlowLight.color.lerp(idleColor, decayAlpha);
          cargoGlowLight.intensity +=
            (IDLE_LIGHT_INTENSITY - cargoGlowLight.intensity) * decayAlpha;

          shadowRingMat.color.lerp(idleColor, decayAlpha);
          shadowRingMat.opacity += (0.22 - shadowRingMat.opacity) * decayAlpha;
          boostFactor += (0 - boostFactor) * decayAlpha;

          const colorDiff =
            Math.abs(cargoMat.emissive.r - idleColor.r) +
            Math.abs(cargoMat.emissive.g - idleColor.g) +
            Math.abs(cargoMat.emissive.b - idleColor.b);

          if (
            colorDiff < 0.003 &&
            Math.abs(cargoMat.emissiveIntensity - IDLE_EMISSIVE_INTENSITY) < 0.01 &&
            boostFactor < 0.004
          ) {
            cargoMat.emissive.copy(idleColor);
            cargoMat.color.copy(idleColor);
            cargoMat.sheenColor.copy(idleSheen);
            cargoMat.emissiveIntensity = IDLE_EMISSIVE_INTENSITY;
            cargoGlowLight.color.copy(idleColor);
            cargoGlowLight.intensity = IDLE_LIGHT_INTENSITY;
            shadowRingMat.color.copy(idleColor);
            shadowRingMat.opacity = 0.22;
            boostFactor = 0;
            trigger.state = "idle";
          }
        }
      }

      // Smooth hovering flight & boost lift
      const hoverY = Math.sin(elapsed * 2.2) * 0.08 + boostFactor * 0.14;
      droneGroup.position.y = hoverY;
      droneGroup.rotation.y = Math.sin(elapsed * 0.75) * 0.34 + pointerX * 0.38;
      droneGroup.rotation.x = Math.cos(elapsed * 1.4) * 0.045 - pointerY * 0.18 + boostFactor * 0.08;
      droneGroup.rotation.z = Math.sin(elapsed * 1.1) * 0.055 - pointerX * 0.14;

      // High-speed rotor spin with smooth boost decay
      const rotorSpeed = 24 + boostFactor * 22;
      rotorPhase += rotorSpeed * dt;
      for (let i = 0; i < rotors.length; i++) {
        const rotor = rotors[i];
        if (rotor) {
          rotor.rotation.y = (i % 2 === 0 ? 1 : -1) * rotorPhase;
        }
      }

      shadowRing.scale.setScalar(1 + Math.sin(elapsed * 2.2) * 0.05 + boostFactor * 0.15);

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);

      for (const geo of geometries) {
        geo.dispose();
      }
      for (const mat of materials) {
        mat.dispose();
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-label="3D Delivery Drone" />
      <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/20 bg-black/35 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white backdrop-blur-md">
        {isPulsing ? (
          <span className="text-emerald-300">● CARGO LOCKED · DISPATCH READY</span>
        ) : (
          <span className="text-indigo-200">● TESSIMO DRONE POD</span>
        )}
      </div>
    </div>
  );
}
