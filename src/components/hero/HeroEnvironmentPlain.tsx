"use client";

import React, { useEffect, useMemo, useRef } from "react";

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
    float driftX = uTime * 0.04 + uScrollProgress * 0.8;
    float driftZ = uTime * 0.03 - uScrollProgress * 0.5;
    p += vec2(driftX, driftZ) * 0.12;

    float g1 = grid(p, 2.6) * 0.26;
    float g2 = grid(p, 11.5) * 0.48;
    float g = max(g1, g2);

    float dist = length(vWorldPos.xz);
    float fade = 1.0 - smoothstep(9.0, 50.0, dist);
    float depthFog = smoothstep(18.0, 42.0, dist);

    float shimmer = sin(uTime * 0.26 + vWorldPos.x * 0.16 + vWorldPos.z * 0.12) * 0.06 + 0.94;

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
    // Columns hidden — glow bar removed
    gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
  }
`;

function createEnvironmentData(count: number) {
  const rng = (seed: number) => {
    const x = Math.sin(seed) * 43758.5453;
    return x - Math.floor(x);
  };

  const positions: [number, number, number][] = [];
  const heights: number[] = [];
  const phases: number[] = [];
  const speeds: number[] = [];

  for (let i = 0; i < count; i++) {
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
}

interface HeroEnvironmentProps {
  scrollProgress: React.MutableRefObject<number>;
  mousePos: React.MutableRefObject<{ x: number; y: number }>;
}

export default function HeroEnvironment({ scrollProgress, mousePos }: HeroEnvironmentProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);

  const { positions, heights, phases, speeds } = useMemo(
    () => createEnvironmentData(140),
    []
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let scene: any = null;
    let camera: any = null;
    let renderer: any = null;
    let gridMesh: any = null;
    let gridMaterial: any = null;
    let columnGeometry: any = null;
    let columnMaterial: any = null;
    let particleGeometry: any = null;
    let particleMaterial: any = null;
    let particles: any = null;
    let resizeRenderer: (() => void) | null = null;
    let isMounted = true;

    const createScene = async () => {
      const THREE = await import("three");
      if (!isMounted || !container) return;

      scene = new THREE.Scene();
      scene.background = new THREE.Color("#020408");
      scene.fog = new THREE.Fog("#02050D", 10, 58);

      camera = new THREE.PerspectiveCamera(56, container.clientWidth / container.clientHeight, 0.1, 140);
      camera.position.set(0, 2.3, 5.8);
      camera.lookAt(0, -0.45, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.3));
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;
      renderer.domElement.style.position = "absolute";
      renderer.domElement.style.inset = "0";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.pointerEvents = "none";
      container.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(new THREE.Color(0.3, 0.4, 0.8), 0.04);
      const directionalLight = new THREE.DirectionalLight(new THREE.Color(0.55, 0.72, 1.0), 0.6);
      directionalLight.position.set(8, 12, -4);
      const pointLight = new THREE.PointLight(new THREE.Color(0.2, 0.35, 0.8), 0.3, 20);
      pointLight.position.set(0, -0.8, 4);
      scene.add(ambientLight, directionalLight, pointLight);

      const fogBack = new THREE.Mesh(
        new THREE.PlaneGeometry(120, 40),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(0.01, 0.02, 0.05),
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
        })
      );
      fogBack.position.set(0, 0, -18);
      scene.add(fogBack);

      const fogGround = new THREE.Mesh(
        new THREE.PlaneGeometry(120, 120),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(0.01, 0.015, 0.04),
          transparent: true,
          opacity: 0.8,
          depthWrite: false,
        })
      );
      fogGround.rotation.x = -Math.PI / 2;
      fogGround.position.set(0, -1.25, 0);
      scene.add(fogGround);

      const gridUniforms = {
        uTime: { value: 0 },
        uScrollProgress: { value: 0 },
      };

      gridMaterial = new THREE.ShaderMaterial({
        vertexShader: gridVertexShader,
        fragmentShader: gridFragmentShader,
        uniforms: gridUniforms,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      gridMesh = new THREE.Mesh(new THREE.PlaneGeometry(120, 120, 1, 1), gridMaterial);
      gridMesh.rotation.x = -Math.PI / 2;
      gridMesh.position.y = -1.2;
      scene.add(gridMesh);

      const columnUniforms = {
        uTime: { value: 0 },
        uScrollProgress: { value: 0 },
      };

      columnGeometry = new THREE.BoxGeometry(0.06, 1, 0.06);
      const aHeight = new Float32Array(positions.length);
      const aPhase = new Float32Array(positions.length);
      const aSpeed = new Float32Array(positions.length);

      heights.forEach((height, index) => {
        aHeight[index] = height;
        aPhase[index] = phases[index];
        aSpeed[index] = speeds[index];
      });

      columnGeometry.setAttribute("aHeight", new THREE.InstancedBufferAttribute(aHeight, 1));
      columnGeometry.setAttribute("aPhase", new THREE.InstancedBufferAttribute(aPhase, 1));
      columnGeometry.setAttribute("aSpeed", new THREE.InstancedBufferAttribute(aSpeed, 1));

      columnMaterial = new THREE.ShaderMaterial({
        vertexShader: columnVertexShader,
        fragmentShader: columnFragmentShader,
        uniforms: columnUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const columnMesh = new THREE.InstancedMesh(columnGeometry, columnMaterial, positions.length);
      columnMesh.frustumCulled = false;

      const dummy = new THREE.Object3D();
      positions.forEach(([x, y, z], index) => {
        dummy.position.set(x, y, z);
        dummy.scale.set(1, heights[index], 1);
        dummy.updateMatrix();
        columnMesh.setMatrixAt(index, dummy.matrix);
      });
      scene.add(columnMesh);

      const particleCount = 600;
      const particlePositions = new Float32Array(particleCount * 3);
      const particleSizes = new Float32Array(particleCount);

      const rnd = (seed: number) => {
        const x = Math.sin(seed) * 43758.5453;
        return x - Math.floor(x);
      };

      for (let i = 0; i < particleCount; i++) {
        particlePositions[i * 3] = (rnd(i * 1.1) - 0.5) * 40;
        particlePositions[i * 3 + 1] = (rnd(i * 2.3) - 0.5) * 12;
        particlePositions[i * 3 + 2] = (rnd(i * 3.7) - 0.5) * 40;
        particleSizes[i] = rnd(i * 5.1) * 3 + 0.5;
      }

      particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
      particleGeometry.setAttribute("size", new THREE.BufferAttribute(particleSizes, 1));

      particleMaterial = new THREE.PointsMaterial({
        color: new THREE.Color(0.2, 0.38, 0.72),
        size: 0.032,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      particles = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particles);

      resizeRenderer = () => {
        if (!container || !camera || !renderer) return;
        const width = container.clientWidth;
        const height = container.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.3));
      };

      const smoothScroll = { value: 0 };
      const smoothMouse = { x: 0, y: 0 };
      const clock = new THREE.Clock();

      const animate = () => {
        if (!camera || !renderer || !particles) return;

        const elapsed = clock.getElapsedTime();
        gridUniforms.uTime.value = elapsed;
        gridUniforms.uScrollProgress.value = scrollProgress.current;
        columnUniforms.uTime.value = elapsed;
        columnUniforms.uScrollProgress.value = scrollProgress.current;

        const targetScroll = scrollProgress.current;
        const targetMouse = mousePos.current;
        smoothScroll.value += (targetScroll - smoothScroll.value) * 0.028;
        smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.028;
        smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.028;

        const ss = smoothScroll.value;
        const smx = smoothMouse.x;
        const smy = smoothMouse.y;

        camera.position.x = smx * 1.05;
        camera.position.y = 2.3 + ss * 2.6 + smy * -0.38;
        camera.position.z = 5.8 + ss * 7.0;
        camera.lookAt(smx * 0.22, -0.45 + ss * 1.05, 0);

        const t = elapsed * 0.02;
        particles.rotation.y = t;
        particles.position.x = Math.sin(t * 0.34) * 0.7;
        particles.position.z = Math.cos(t * 0.28) * 0.7;

        renderer.render(scene, camera);
        frameRef.current = window.requestAnimationFrame(animate);
      };

      window.addEventListener("resize", resizeRenderer, { passive: true });
      resizeRenderer();
      frameRef.current = window.requestAnimationFrame(animate);
    };

    createScene();

    return () => {
      isMounted = false;
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
      if (resizeRenderer) {
        window.removeEventListener("resize", resizeRenderer);
      }
      if (container && renderer?.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer?.dispose();
      gridMesh?.geometry.dispose();
      gridMaterial?.dispose();
      columnGeometry?.dispose();
      columnMaterial?.dispose();
      particleGeometry?.dispose();
      particleMaterial?.dispose();
    };
  }, [positions, heights, phases, speeds, scrollProgress, mousePos]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  );
}