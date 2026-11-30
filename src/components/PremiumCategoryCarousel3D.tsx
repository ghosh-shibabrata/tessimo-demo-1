import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { productImage } from "@/lib/product-images";

export interface CategoryPane3D {
  id: string;
  label: string;
  subtitle: string;
  badge: string;
  imageId: string;
  accent: string;
  tint: string;
  routeCategory: string;
}

export const CAROUSEL_CATEGORIES: CategoryPane3D[] = [
  {
    id: "fresh-fruits",
    label: "Fresh Fruits",
    subtitle: "Orchard-picked daily",
    badge: "UP TO 25% OFF",
    imageId: "p2",
    accent: "#6ee7b7",
    tint: "rgba(16, 185, 129, 0.24)",
    routeCategory: "fruits",
  },
  {
    id: "snacks-drinks",
    label: "Snacks & Drinks",
    subtitle: "Chilled sips & crunch",
    badge: "10 MIN CHILL",
    imageId: "p16",
    accent: "#fcd34d",
    tint: "rgba(245, 158, 11, 0.22)",
    routeCategory: "snacks",
  },
  {
    id: "instant-meals",
    label: "Instant Meals",
    subtitle: "Artisan bowls & pizzas",
    badge: "READY FAST",
    imageId: "p19",
    accent: "#93c5fd",
    tint: "rgba(59, 130, 246, 0.24)",
    routeCategory: "instant",
  },
  {
    id: "bakery",
    label: "Bakery",
    subtitle: "Warm loaves & cookies",
    badge: "OVEN FRESH",
    imageId: "p7",
    accent: "#f9a8d4",
    tint: "rgba(236, 72, 153, 0.22)",
    routeCategory: "dairy",
  },
  {
    id: "dairy-eggs",
    label: "Dairy & Eggs",
    subtitle: "Farm milk & proteins",
    badge: "DAILY ESSENTIALS",
    imageId: "p6",
    accent: "#5eead4",
    tint: "rgba(20, 184, 166, 0.24)",
    routeCategory: "dairy",
  },
];

const TAU = Math.PI * 2;
const PANE_COUNT = CAROUSEL_CATEGORIES.length;
const ANGLE_STEP = TAU / PANE_COUNT;

function normalizeAngle(rad: number): number {
  return Math.atan2(Math.sin(rad), Math.cos(rad));
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function paintGlassPaneCanvas(
  canvas: HTMLCanvasElement,
  category: CategoryPane3D,
  img?: HTMLImageElement,
) {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, width, height);

  const pad = 16;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;
  const cornerRadius = 54;

  // Ambient halo behind glass card
  ctx.save();
  drawRoundedRectPath(ctx, pad, pad, cardW, cardH, cornerRadius);
  ctx.shadowColor = category.tint;
  ctx.shadowBlur = 28;
  ctx.fillStyle = "rgba(7, 15, 14, 0.72)";
  ctx.fill();
  ctx.restore();

  // Clip inside rounded glass card
  ctx.save();
  drawRoundedRectPath(ctx, pad, pad, cardW, cardH, cornerRadius);
  ctx.clip();

  // Deep smoked-glass obsidian gradient
  const bgGrad = ctx.createLinearGradient(pad, pad, width - pad, height - pad);
  bgGrad.addColorStop(0, "rgba(255, 255, 255, 0.2)");
  bgGrad.addColorStop(0.35, "rgba(18, 34, 30, 0.78)");
  bgGrad.addColorStop(1, "rgba(6, 14, 14, 0.94)");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(pad, pad, cardW, cardH);

  // Subtle colored ambient wash
  const washGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.36,
    20,
    width * 0.5,
    height * 0.38,
    310,
  );
  washGrad.addColorStop(0, category.tint);
  washGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = washGrad;
  ctx.fillRect(pad, pad, cardW, cardH);

  // Studio product photograph framed in a luxury squircle/portal
  const photoSize = 312;
  const photoX = (width - photoSize) / 2;
  const photoY = 128;
  const photoRadius = 64;

  // Soft studio spotlight behind photo frame
  ctx.save();
  drawRoundedRectPath(ctx, photoX - 6, photoY - 6, photoSize + 12, photoSize + 12, photoRadius + 4);
  ctx.shadowColor = category.accent;
  ctx.shadowBlur = 26;
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRectPath(ctx, photoX, photoY, photoSize, photoSize, photoRadius);
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    // Draw cover-fitted studio photo
    const scale = Math.max(photoSize / img.naturalWidth, photoSize / img.naturalHeight);
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const dx = photoX + (photoSize - drawW) / 2;
    const dy = photoY + (photoSize - drawH) / 2;
    ctx.drawImage(img, dx, dy, drawW, drawH);

    // Subtle glass sheen across photo
    const photoSheen = ctx.createLinearGradient(photoX, photoY, photoX + photoSize, photoY + photoSize);
    photoSheen.addColorStop(0, "rgba(255, 255, 255, 0.2)");
    photoSheen.addColorStop(0.35, "rgba(255, 255, 255, 0)");
    photoSheen.addColorStop(1, "rgba(0, 0, 0, 0.24)");
    ctx.fillStyle = photoSheen;
    ctx.fillRect(photoX, photoY, photoSize, photoSize);
  } else {
    // Sleek studio shimmer placeholder until image loads
    const phGrad = ctx.createLinearGradient(photoX, photoY, photoX + photoSize, photoY + photoSize);
    phGrad.addColorStop(0, "rgba(255,255,255,0.16)");
    phGrad.addColorStop(1, category.tint);
    ctx.fillStyle = phGrad;
    ctx.fillRect(photoX, photoY, photoSize, photoSize);
  }
  ctx.restore();

  // Crisp metallic-glass bezel around product photo
  drawRoundedRectPath(ctx, photoX, photoY, photoSize, photoSize, photoRadius);
  const bezelGrad = ctx.createLinearGradient(photoX, photoY, photoX + photoSize, photoY + photoSize);
  bezelGrad.addColorStop(0, "rgba(255, 255, 255, 0.78)");
  bezelGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.22)");
  bezelGrad.addColorStop(1, category.accent);
  ctx.lineWidth = 3;
  ctx.strokeStyle = bezelGrad;
  ctx.stroke();

  // Diagonal architectural glass highlight across upper pane
  const sheenGrad = ctx.createLinearGradient(pad, pad, width * 0.85, height * 0.45);
  sheenGrad.addColorStop(0, "rgba(255, 255, 255, 0.22)");
  sheenGrad.addColorStop(0.3, "rgba(255, 255, 255, 0.04)");
  sheenGrad.addColorStop(0.6, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(pad, pad, cardW, cardH);

  // Top editorial badge pill
  const badgeText = category.badge;
  ctx.font = "800 20px system-ui, -apple-system, Segoe UI, sans-serif";
  const badgeMetrics = ctx.measureText(badgeText);
  const badgeW = badgeMetrics.width + 44;
  const badgeH = 42;
  const badgeX = (width - badgeW) / 2;
  const badgeY = pad + 38;

  drawRoundedRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 21);
  ctx.fillStyle = "rgba(8, 20, 17, 0.65)";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
  ctx.stroke();

  ctx.fillStyle = category.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, width / 2, badgeY + badgeH / 2 + 1);

  // Category Title
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 48px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(category.label, width / 2, height * 0.705, cardW - 64);

  // Subtitle
  ctx.fillStyle = "rgba(226, 245, 238, 0.8)";
  ctx.font = "600 25px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(category.subtitle, width / 2, height * 0.775, cardW - 72);

  // Bottom frosted CTA pill
  const ctaW = 248;
  const ctaH = 52;
  const ctaX = (width - ctaW) / 2;
  const ctaY = height - pad - 84;
  drawRoundedRectPath(ctx, ctaX, ctaY, ctaW, ctaH, 26);
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = category.accent;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 22px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("Select aisle  →", width / 2, ctaY + ctaH / 2 + 1);

  ctx.restore();

  // Crisp outer champagne-glass border
  drawRoundedRectPath(ctx, pad + 1.5, pad + 1.5, cardW - 3, cardH - 3, cornerRadius);
  const borderGrad = ctx.createLinearGradient(pad, pad, width - pad, height - pad);
  borderGrad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
  borderGrad.addColorStop(0.45, "rgba(255, 255, 255, 0.2)");
  borderGrad.addColorStop(1, category.accent);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = borderGrad;
  ctx.stroke();
}

function createGlassPaneTexture(
  category: CategoryPane3D,
  maxAnisotropy: number,
  isDisposed: () => boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 800;

  paintGlassPaneCanvas(canvas, category);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;

  const imgSrc = productImage(category.imageId);
  if (imgSrc) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (isDisposed()) return;
      paintGlassPaneCanvas(canvas, category, img);
      texture.needsUpdate = true;
    };
    img.src = imgSrc;
  }

  return texture;
}

function createBackplateTexture(category: CategoryPane3D): THREE.CanvasTexture {
  const width = 256;
  const height = 320;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    drawRoundedRectPath(ctx, 8, 8, width - 16, height - 16, 24);
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.22)");
    grad.addColorStop(1, category.tint);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function PremiumCategoryCarousel3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const controlsRef = useRef<{ stepBy: (delta: number) => void } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let disposed = false;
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

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100);
    camera.position.set(0, 0.28, 6.0);
    camera.lookAt(0, -0.04, 0);

    // Luxury studio three-point lighting + dynamic specular sweep
    const ambientLight = new THREE.AmbientLight(0xecfdf5, 1.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(3.2, 4.4, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6ee7b7, 1.25);
    rimLight.position.set(-4.5, 1.5, -2.5);
    scene.add(rimLight);

    const specularPointLight = new THREE.PointLight(0xfde68a, 3.0, 12);
    specularPointLight.position.set(0, 1.6, 4.5);
    scene.add(specularPointLight);

    const carouselGroup = new THREE.Group();
    scene.add(carouselGroup);

    // Brushed metallic-emerald structural curved arc rail
    const arcPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i++) {
      const t = (i / 48) * Math.PI - Math.PI / 2;
      arcPoints.push(new THREE.Vector3(Math.sin(t) * 3.6, -1.32, Math.cos(t) * 1.98 - 1.25));
    }
    const arcCurve = new THREE.CatmullRomCurve3(arcPoints);
    const arcGeo = new THREE.TubeGeometry(arcCurve, 64, 0.022, 12, false);
    const arcMat = new THREE.MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: 0x10b981,
      emissiveIntensity: 0.45,
      roughness: 0.24,
      metalness: 0.78,
      transparent: true,
      opacity: 0.65,
    });
    const arcRail = new THREE.Mesh(arcGeo, arcMat);
    carouselGroup.add(arcRail);

    // Soft floating champagne/mint depth motes
    const particleCount = 48;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 9.5;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 3.8;
      particlePositions[i * 3 + 2] = -1.5 - Math.random() * 3.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xd1fae5,
      size: 0.04,
      transparent: true,
      opacity: 0.5,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const frontGeo = new THREE.PlaneGeometry(1.78, 2.22);
    const backGeo = new THREE.PlaneGeometry(1.8, 2.24);

    interface PaneEntry {
      category: CategoryPane3D;
      index: number;
      group: THREE.Group;
      hitMesh: THREE.Mesh;
      frontMat: THREE.MeshPhysicalMaterial;
      backMat: THREE.MeshBasicMaterial;
      frontTexture: THREE.CanvasTexture;
      backTexture: THREE.CanvasTexture;
      pulse: number;
    }

    const panes: PaneEntry[] = CAROUSEL_CATEGORIES.map((category, index) => {
      const group = new THREE.Group();

      const frontTexture = createGlassPaneTexture(category, maxAnisotropy, () => disposed);
      const backTexture = createBackplateTexture(category);

      const frontMat = new THREE.MeshPhysicalMaterial({
        map: frontTexture,
        transparent: true,
        roughness: 0.14,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        reflectivity: 0.95,
        depthWrite: false,
      });

      const backMat = new THREE.MeshBasicMaterial({
        map: backTexture,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      });

      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      frontMesh.position.z = 0.032;
      frontMesh.userData["categoryIndex"] = index;

      const backMesh = new THREE.Mesh(backGeo, backMat);
      backMesh.position.z = -0.05;

      group.add(backMesh);
      group.add(frontMesh);
      carouselGroup.add(group);

      return {
        category,
        index,
        group,
        hitMesh: frontMesh,
        frontMat,
        backMat,
        frontTexture,
        backTexture,
        pulse: 0,
      };
    });

    let arcRadiusX = 3.25;
    let arcRadiusZ = 1.98;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;

      if (width < 540) {
        camera.fov = 45;
        camera.position.z = 6.95;
        arcRadiusX = 2.65;
        arcRadiusZ = 1.72;
      } else if (width < 900) {
        camera.fov = 40;
        camera.position.z = 6.35;
        arcRadiusX = 3.05;
        arcRadiusZ = 1.88;
      } else {
        camera.fov = 36;
        camera.position.z = 5.95;
        arcRadiusX = 3.38;
        arcRadiusZ = 2.08;
      }
      camera.updateProjectionMatrix();
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    let angle = 0;
    let targetAngle: number | null = null;
    let velocity = 0;
    let dragging = false;
    let activePointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastMoveTime = performance.now();
    let dragTravel = 0;
    let lastReportedIndex = 0;
    let hoverNdcX = 0;
    let hoverNdcY = 0;

    const raycaster = new THREE.Raycaster();
    const pointerVec = new THREE.Vector2();

    const stepBy = (deltaSteps: number) => {
      const base =
        targetAngle !== null ? targetAngle : Math.round(angle / ANGLE_STEP) * ANGLE_STEP;
      targetAngle = base + deltaSteps * ANGLE_STEP;
      velocity = 0;
    };
    controlsRef.current = { stepBy };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastMoveTime = performance.now();
      dragTravel = 0;
      velocity = 0;
      targetAngle = null;
      setIsDragging(true);
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        hoverNdcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        hoverNdcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      }

      if (!dragging || e.pointerId !== activePointerId) return;

      const now = performance.now();
      const dtMs = Math.max(8, now - lastMoveTime);
      const dx = e.clientX - lastX;
      const dy = e.clientY - startY;
      dragTravel = Math.hypot(e.clientX - startX, dy);

      const sensitivity = rect.width < 540 ? 0.0068 : 0.0046;
      const deltaAngle = dx * sensitivity;
      angle += deltaAngle;

      const instantVelocity = (deltaAngle / dtMs) * 1000;
      velocity = velocity * 0.45 + instantVelocity * 0.55;

      lastX = e.clientX;
      lastMoveTime = now;
    };

    const handlePointerEnd = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== activePointerId) return;
      dragging = false;
      activePointerId = null;
      setIsDragging(false);

      try {
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }

      if (dragTravel < 8) {
        velocity = 0;
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          pointerVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerVec.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointerVec, camera);

          const hits = raycaster.intersectObjects(
            panes.map((p) => p.hitMesh),
            false,
          );
          const firstHit = hits[0];
          if (firstHit) {
            const idx = firstHit.object.userData["categoryIndex"] as number | undefined;
            const pane = idx !== undefined ? panes[idx] : undefined;
            if (pane) {
              console.log("Selected category:", pane.category.id);
              setSelectedId(pane.category.id);
              pane.pulse = 1;

              const currentSlotAngle = pane.index * ANGLE_STEP + angle;
              const diff = normalizeAngle(currentSlotAngle);
              targetAngle = angle - diff;
            }
          }
        }
      } else {
        velocity = Math.max(-10, Math.min(10, velocity));
      }
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerEnd);
    canvas.addEventListener("pointercancel", handlePointerEnd);

    let rafId = 0;
    let prevTime = performance.now();
    const startTime = prevTime;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      const elapsed = (now - startTime) / 1000;
      prevTime = now;

      if (!dragging) {
        if (targetAngle !== null) {
          const diff = targetAngle - angle;
          angle += diff * (1 - Math.exp(-8.5 * dt));
          if (Math.abs(diff) < 0.0015) {
            angle = targetAngle;
            targetAngle = null;
          }
        } else if (Math.abs(velocity) > 0.025) {
          angle += velocity * dt;
          velocity *= Math.pow(0.925, dt * 60);
        } else {
          velocity = 0;
          const nearest = Math.round(angle / ANGLE_STEP) * ANGLE_STEP;
          angle += (nearest - angle) * (1 - Math.exp(-6.5 * dt));
        }
      }

      const targetLightX = hoverNdcX * 2.8;
      const targetLightY = 1.4 + hoverNdcY * 1.2;
      specularPointLight.position.x += (targetLightX - specularPointLight.position.x) * 0.08;
      specularPointLight.position.y += (targetLightY - specularPointLight.position.y) * 0.08;

      carouselGroup.rotation.x += (hoverNdcY * 0.05 - carouselGroup.rotation.x) * 0.06;
      particles.rotation.y = elapsed * 0.03 + angle * 0.16;

      let closestFrontIndex = 0;
      let smallestAbsTheta = Infinity;

      for (const pane of panes) {
        const theta = normalizeAngle(pane.index * ANGLE_STEP + angle);
        const absTheta = Math.abs(theta);
        if (absTheta < smallestAbsTheta) {
          smallestAbsTheta = absTheta;
          closestFrontIndex = pane.index;
        }

        const x = Math.sin(theta) * arcRadiusX;
        const z = Math.cos(theta) * arcRadiusZ - arcRadiusZ * 0.52;
        const floatY = Math.sin(elapsed * 1.45 + pane.index * 1.26) * 0.055;
        const arcLift = (1 - absTheta / Math.PI) * 0.14;
        const y = floatY + arcLift - 0.04;

        pane.group.position.set(x, y, z);
        pane.group.rotation.y = -Math.sin(theta) * 0.44 + hoverNdcX * 0.05;
        pane.group.rotation.x = Math.cos(theta) * 0.03;

        if (pane.pulse > 0.001) {
          pane.pulse *= Math.pow(0.86, dt * 60);
        } else {
          pane.pulse = 0;
        }

        const depthFactor = (Math.cos(theta) + 1) * 0.5;
        const scale = 0.68 + depthFactor * 0.4 + pane.pulse * 0.08;
        pane.group.scale.setScalar(scale);

        pane.frontMat.opacity = 0.4 + depthFactor * 0.6;
        pane.backMat.opacity = 0.24 + depthFactor * 0.38;
        pane.group.renderOrder = Math.round(depthFactor * 100);
      }

      if (closestFrontIndex !== lastReportedIndex) {
        lastReportedIndex = closestFrontIndex;
        setActiveIndex(closestFrontIndex);
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerEnd);
      canvas.removeEventListener("pointercancel", handlePointerEnd);

      frontGeo.dispose();
      backGeo.dispose();
      arcGeo.dispose();
      arcMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      for (const pane of panes) {
        pane.frontTexture.dispose();
        pane.backTexture.dispose();
        pane.frontMat.dispose();
        pane.backMat.dispose();
      }
      renderer.dispose();
    };
  }, []);

  const activeCategory = CAROUSEL_CATEGORIES[activeIndex] ?? CAROUSEL_CATEGORIES[0]!;
  const selectedCategory = CAROUSEL_CATEGORIES.find((c) => c.id === selectedId);
  const activeThumb = productImage(activeCategory.imageId);

  return (
    <section
      aria-label="3D Featured Categories Carousel"
      className="relative mb-5 overflow-hidden rounded-3xl border border-white/15 bg-linear-to-br from-[#061511] via-[#0a221a] to-[#061220] text-white shadow-[0_28px_70px_-20px_rgba(3,20,14,0.75)]"
    >
      {/* Subtle luxury studio spotlight glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-emerald-400/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 size-80 rounded-full bg-amber-300/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/35 to-transparent"
      />

      {/* Top Editorial HUD */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-4 md:px-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-wider uppercase backdrop-blur-md">
            <Sparkles className="size-3 text-emerald-300" />
            Tessimo Atelier · 3D Aisles
          </span>
          <span className="hidden text-xs font-medium text-emerald-100/70 sm:inline">
            Drag or swipe to spin · Tap any pane
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Spin carousel left"
            onClick={() => controlsRef.current?.stepBy(1)}
            className="grid size-8 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 active:scale-95"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Spin carousel right"
            onClick={() => controlsRef.current?.stepBy(-1)}
            className="grid size-8 place-items-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 active:scale-95"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      {/* Vanilla WebGL Canvas */}
      <div ref={containerRef} className="relative h-[275px] w-full sm:h-[315px] md:h-[350px]">
        <canvas
          ref={canvasRef}
          className={`block h-full w-full touch-pan-y select-none ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        />
      </div>

      {/* Bottom status & quick-open bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-black/30 px-4 py-2.5 backdrop-blur-xl md:px-6">
        <div className="flex items-center gap-2.5 text-xs">
          {activeThumb && (
            <img
              src={activeThumb}
              alt=""
              width={24}
              height={24}
              className="size-6 rounded-md object-cover ring-1 ring-white/30"
            />
          )}
          <span className="font-bold tracking-tight text-white">{activeCategory.label}</span>
          <span className="hidden text-emerald-100/70 sm:inline">· {activeCategory.subtitle}</span>
          {selectedCategory && (
            <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-300/40">
              Selected: {selectedCategory.id}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {CAROUSEL_CATEGORIES.map((c, i) => (
              <span
                key={c.id}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === activeIndex ? "w-5 bg-emerald-300" : "w-1.5 bg-white/30"
                }`}
              />
            ))}
          </div>
          <Link
            to="/category/$id"
            params={{ id: activeCategory.routeCategory }}
            className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25"
          >
            Browse aisle →
          </Link>
        </div>
      </div>
    </section>
  );
}
