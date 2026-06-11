"use client";

// ─────────────────────────────────────────────────────────────────────────────
// HERO ENVIRONMENT — WebGL scene via React Three Fiber
//
// This is the PRIMARY visual layer. Text sits on top of this.
// The environment exists independently — if all text were removed,
// this scene should still feel impressive and alive.
//
// WHAT THIS RENDERS:
// An infinite dark field of architectural precision.
// Think: a data center floor plan viewed from above, alive and breathing.
//
// LAYERS (back to front):
//   1. Deep background fog — volumetric depth
//   2. Grid plane — infinite receding technical grid, perspective-correct
//   3. Floating data columns — vertical bars at different heights/speeds
//   4. Connection mesh — thin lines tracing between columns like live data
//   5. Ambient particles — microscopic dust in the light
//   6. Directional accent light — single blue-white beam from top-right
//
// SCROLL BEHAVIOR:
//   Camera pulls back and slightly tilts as the user scrolls
//   Environment responds to scroll progress passed as a uniform
//   Columns pulse in response to scroll velocity
//
// MOUSE PARALLAX:
//   Camera has gentle mouse-tracking parallax on X/Y
//   Creates the "living" feeling before any scroll happens
// ─────────────────────────────────────────────────────────────────────────────

import React, { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// ── GLSL Shaders ──────────────────────────────────────────────────────────────

// Grid shader — infinite receding grid with perspective fade
const gridVertexShader = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const gridFragmentShader = `
  uniform float uTime;
  uniform float uScrollProgress;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  float grid(vec2 p, float spacing) {
    vec2 g = abs(fract(p / spacing - 0.5) - 0.5) / fwidth(p / spacing);
    return 1.0 - min(min(g.x, g.y), 1.0);
  }

  void main() {
    vec2 p = vWorldPos.xz;

    // Slow drift through the grid for natural motion
    float driftX = uTime * 0.04 + uScrollProgress * 0.8;
    float driftZ = uTime * 0.03 - uScrollProgress * 0.5;
    p += vec2(driftX, driftZ) * 0.12;

    // Two grid scales — near crisp details and distant structure
    float g1 = grid(p, 2.6) * 0.26;
    float g2 = grid(p, 11.5) * 0.48;
    float g = max(g1, g2);

    // Distance-based fade from camera
    float dist = length(vWorldPos.xz);
    float fade = 1.0 - smoothstep(9.0, 50.0, dist);
    float depthFog = smoothstep(18.0, 42.0, dist);

    // Subtle scan shimmer on major lines
    float shimmer = sin(uTime * 0.26 + vWorldPos.x * 0.16 + vWorldPos.z * 0.12) * 0.06 + 0.94;

    // Soft glow at major grid intersections
    vec2 intersection = fract(p / 11.5 - 0.5) - 0.5;
    float glow = smoothstep(0.12, 0.0, length(intersection)) * 0.14;
    glow *= fade * (1.0 - depthFog) * (0.8 + uScrollProgress * 0.12);

    vec3 baseCol = mix(
      vec3(0.04, 0.06, 0.10),
      vec3(0.18, 0.32, 0.65),
      g2
    );
    vec3 detailCol = mix(baseCol, vec3(0.10, 0.16, 0.24), g1 * (1.0 - g2));
    vec3 col = mix(detailCol, vec3(0.08, 0.14, 0.26), depthFog * 0.8);
    col += vec3(0.20, 0.42, 0.95) * glow * 0.35;

    float alpha = g * fade * shimmer * (1.0 + uScrollProgress * 0.18);
    gl_FragColor = vec4(col, alpha * 0.75);
  }
`;

// Column shader — vertical bars with pulse animation
const columnVertexShader = `
  attribute float aHeight;
  attribute float aPhase;
  attribute float aSpeed;
  uniform float uTime;
  uniform float uScrollProgress;
  varying float vHeight;
  varying float vNormY;
  varying float vPhase;

  void main() {
    vHeight = aHeight;
    vNormY = (position.y / aHeight + 1.0) * 0.5;
    vPhase = aPhase;

    // Smooth breathing and directional drift
    float breathe = sin(uTime * aSpeed * 0.18 + aPhase) * 0.08 + 0.92;
    float drift   = sin(uTime * aSpeed * 0.12 + aPhase * 0.7) * 0.035;
    float sway    = cos(uTime * aSpeed * 0.09 + aPhase * 1.1) * 0.022;

    vec3 pos = position;
    pos.y *= breathe;
    pos.x += drift * (1.0 - uScrollProgress * 0.18);
    pos.z += sway * 0.16;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const columnFragmentShader = `
  uniform float uTime;
  uniform float uScrollProgress;
  varying float vHeight;
  varying float vNormY;
  varying float vPhase;

  void main() {
    // Vertical gradient — bright at top, fades to base
    float topGlow = pow(vNormY, 1.9);

    // Slow scan wash toward the top
    float scanY = fract(uTime * 0.12 + vPhase * 0.9);
    float scan = smoothstep(0.0, 0.06, scanY) * smoothstep(0.12, 0.06, scanY);
    scan *= 1.6;

    // Core color palette
    vec3 baseCol = vec3(0.07, 0.12, 0.22);
    vec3 topCol  = vec3(0.22, 0.44, 0.80);
    vec3 scanCol = vec3(0.46, 0.72, 0.98);

    vec3 col = mix(baseCol, topCol, topGlow);
    col += scanCol * scan * topGlow * 0.35;

    // Scroll-driven glow
    float brightness = 1.0 + uScrollProgress * 0.24;
    col *= brightness;

    float alpha = (topGlow * 0.55 + scan * 0.28) * 0.72;
    gl_FragColor = vec4(col, alpha);
  }
`;

// ── Grid Plane ────────────────────────────────────────────────────────────────
function GridPlane({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const matRef = useRef<THREE.ShaderMaterial>(null!);

  const uniforms = useMemo(() => ({
    uTime:           { value: 0 },
    uScrollProgress: { value: 0 },
  }), []);

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uScrollProgress.value = scrollProgress.current;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
      <planeGeometry args={[120, 120, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={gridVertexShader}
        fragmentShader={gridFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// ── Data Columns ──────────────────────────────────────────────────────────────
function DataColumns({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const matRef  = useRef<THREE.ShaderMaterial>(null!);

  const COUNT = 140;

  // Generate column positions, heights, phases
  const { positions, heights, phases, speeds } = useMemo(() => {
    const rng = (seed: number) => {
      const x = Math.sin(seed) * 43758.5453;
      return x - Math.floor(x);
    };
    const positions: [number, number, number][] = [];
    const heights: number[] = [];
    const phases: number[] = [];
    const speeds: number[] = [];

    for (let i = 0; i < COUNT; i++) {
      const angle  = rng(i * 1.17) * Math.PI * 2;
      const radius = 2.5 + rng(i * 2.41) * 24.0;
      const depth  = 1.0 + rng(i * 3.64) * 28.0;
      const x      = Math.cos(angle) * radius * (0.9 + rng(i * 4.71) * 0.25);
      const z      = Math.sin(angle) * depth;
      const h      = 0.15 + rng(i * 3.93) * 3.0;
      positions.push([x, -1.2 + h / 2, z]);
      heights.push(h);
      phases.push(rng(i * 5.13) * Math.PI * 2);
      speeds.push(0.34 + rng(i * 7.37) * 1.0);
    }
    return { positions, heights, phases, speeds };
  }, []);

  // Build instanced geometry with per-instance attributes
  const geometry = useMemo(() => {
    const geo = new THREE.BoxGeometry(0.06, 1, 0.06);

    const aHeight = new Float32Array(COUNT);
    const aPhase  = new Float32Array(COUNT);
    const aSpeed  = new Float32Array(COUNT);
    heights.forEach((h, i) => { aHeight[i] = h; });
    phases.forEach((p, i)  => { aPhase[i] = p;  });
    speeds.forEach((s, i)  => { aSpeed[i] = s;  });

    geo.setAttribute("aHeight", new THREE.InstancedBufferAttribute(aHeight, 1));
    geo.setAttribute("aPhase",  new THREE.InstancedBufferAttribute(aPhase,  1));
    geo.setAttribute("aSpeed",  new THREE.InstancedBufferAttribute(aSpeed,  1));
    return geo;
  }, [heights, phases, speeds]);

  // Set instance matrices once
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    positions.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      dummy.scale.set(1, heights[i], 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions, heights]);

  const uniforms = useMemo(() => ({
    uTime:           { value: 0 },
    uScrollProgress: { value: 0 },
  }), []);

  useFrame(({ clock }) => {
    uniforms.uTime.value           = clock.elapsedTime;
    uniforms.uScrollProgress.value = scrollProgress.current;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, COUNT]}
      frustumCulled={false}
    >
      <shaderMaterial
        ref={matRef}
        vertexShader={columnVertexShader}
        fragmentShader={columnFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}

// ── Ambient Particles ─────────────────────────────────────────────────────────
function AmbientParticles({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const pointsRef = useRef<THREE.Points>(null!);

  const COUNT = 600;

  const { positions, sizes } = useMemo(() => {
    const rng = (s: number) => { const x = Math.sin(s) * 43758.5453; return x - Math.floor(x); };
    const positions = new Float32Array(COUNT * 3);
    const sizes     = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3]     = (rng(i * 1.1) - 0.5) * 40;
      positions[i * 3 + 1] = (rng(i * 2.3) - 0.5) * 12;
      positions[i * 3 + 2] = (rng(i * 3.7) - 0.5) * 40;
      sizes[i] = rng(i * 5.1) * 3 + 0.5;
    }
    return { positions, sizes };
  }, []);

  const uniforms = useMemo(() => ({
    uTime:  { value: 0 },
    uColor: { value: new THREE.Color(0.3, 0.55, 1.0) },
  }), []);

  useFrame(({ clock }) => {
    uniforms.uTime.value = clock.elapsedTime;
    if (pointsRef.current) {
      const t = clock.elapsedTime * 0.02;
      pointsRef.current.rotation.y = t;
      pointsRef.current.position.x = Math.sin(t * 0.34) * 0.7;
      pointsRef.current.position.z = Math.cos(t * 0.28) * 0.7;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          itemSize={3}
          count={positions.length / 3}
        />
        <bufferAttribute
          attach="attributes-size"
          array={sizes}
          itemSize={1}
          count={sizes.length}
        />
      </bufferGeometry>
      <pointsMaterial
        color={new THREE.Color(0.20, 0.38, 0.72)}
        size={0.032}
        sizeAttenuation
        transparent
        opacity={0.22}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// ── Camera Controller — mouse parallax + scroll retreat ───────────────────────
function CameraController({
  scrollProgress,
  mousePos,
}: {
  scrollProgress: React.MutableRefObject<number>;
  mousePos: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const { camera } = useThree();

  // Smooth values
  const smoothScroll = useRef(0);
  const smoothMouse  = useRef({ x: 0, y: 0 });

  useFrame(() => {
    const sp = scrollProgress.current;
    const mp = mousePos.current;

    // Exponential smoothing
    smoothScroll.current += (sp - smoothScroll.current) * 0.028;
    smoothMouse.current.x += (mp.x - smoothMouse.current.x) * 0.028;
    smoothMouse.current.y += (mp.y - smoothMouse.current.y) * 0.028;

    const ss = smoothScroll.current;
    const sm = smoothMouse.current;

    const baseZ = 5.8;
    const baseY = 2.3;

    camera.position.x = sm.x * 1.05;
    camera.position.y = baseY + ss * 2.6 + sm.y * -0.38;
    camera.position.z = baseZ + ss * 7.0;

    const lookX = sm.x * 0.22;
    const lookY = -0.45 + ss * 1.05;
    camera.lookAt(lookX, lookY, 0);
  });

  return null;
}

// ── Volumetric Fog Sphere ─────────────────────────────────────────────────────
function DepthFog() {
  return (
    <>
      {/* Back fog layer */}
      <mesh position={[0, 0, -18]}>
        <planeGeometry args={[120, 40]} />
        <meshBasicMaterial
          color={new THREE.Color(0.01, 0.02, 0.05)}
          transparent
          opacity={0.92}
          depthWrite={false}
        />
      </mesh>
      {/* Ground fog */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.25, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshBasicMaterial
          color={new THREE.Color(0.01, 0.015, 0.04)}
          transparent
          opacity={0.8}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

// ── Accent Lights ─────────────────────────────────────────────────────────────
function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.04} color={new THREE.Color(0.3, 0.4, 0.8)} />
      {/* Main cold key light — top-right */}
      <directionalLight
        position={[8, 12, -4]}
        intensity={0.6}
        color={new THREE.Color(0.55, 0.72, 1.0)}
      />
      {/* Subtle fill from below — warm contrast */}
      <pointLight
        position={[0, -0.8, 4]}
        intensity={0.3}
        color={new THREE.Color(0.2, 0.35, 0.8)}
        distance={20}
      />
    </>
  );
}

// ── Inner Scene — uses R3F hooks ──────────────────────────────────────────────
function Scene({
  scrollProgress,
  mousePos,
}: {
  scrollProgress: React.MutableRefObject<number>;
  mousePos: React.MutableRefObject<{ x: number; y: number }>;
}) {
  return (
    <>
      <SceneLights />
      <DepthFog />
      <GridPlane     scrollProgress={scrollProgress} />
      <DataColumns   scrollProgress={scrollProgress} />
      <AmbientParticles scrollProgress={scrollProgress} />
      <CameraController scrollProgress={scrollProgress} mousePos={mousePos} />
      <fog attach="fog" args={["#02050D", 10, 58]} />
    </>
  );
}

// ── Public Component ──────────────────────────────────────────────────────────
interface HeroEnvironmentProps {
  scrollProgress: React.MutableRefObject<number>;
  mousePos: React.MutableRefObject<{ x: number; y: number }>;
}

export default function HeroEnvironment({ scrollProgress, mousePos }: HeroEnvironmentProps) {
  return (
    <Canvas
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
      camera={{
        fov: 56,
        near: 0.1,
        far: 140,
        position: [0, 2.3, 5.8],
      }}
      dpr={[1, 1.3]}
    >
      <color attach="background" args={["#020408"]} />
      <Scene scrollProgress={scrollProgress} mousePos={mousePos} />
    </Canvas>
  );
}
