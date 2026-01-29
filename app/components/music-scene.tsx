"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial, Text } from "@react-three/drei";
import * as THREE from "three";

// --- ДОПОМІЖНІ ФУНКЦІЇ ПОЗА КОМПОНЕНТАМИ ---
// Це виправляє помилку "react-hooks/purity" (Math.random)
const getParticleData = (count: number) => {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const color1 = new THREE.Color("#7dd3fc");
  const color2 = new THREE.Color("#c4b5fd");

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = 3.5 + Math.random() * 2;

    pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pos[i * 3 + 2] = r * Math.cos(phi);

    const mixedColor = color1.clone().lerp(color2, Math.random());
    col[i * 3] = mixedColor.r;
    col[i * 3 + 1] = mixedColor.g;
    col[i * 3 + 2] = mixedColor.b;
  }
  return { pos, col };
};

// Анімована сфера з хвилями
function WaveSphere() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor1: { value: new THREE.Color("#7dd3fc") },
    uColor2: { value: new THREE.Color("#c4b5fd") },
  }), []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.1;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  const vertexShader = `
    varying vec2 vUv;
    varying vec3 vPosition;
    uniform float uTime;
    void main() {
      vUv = uv;
      vPosition = position;
      vec3 pos = position;
      float wave = sin(pos.x * 3.0 + uTime * 2.0) * 0.05;
      wave += sin(pos.y * 4.0 + uTime * 1.5) * 0.05;
      wave += sin(pos.z * 2.5 + uTime * 1.8) * 0.05;
      pos += normal * wave;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  const fragmentShader = `
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform float uTime;
    varying vec2 vUv;
    varying vec3 vPosition;
    void main() {
      float mixFactor = sin(vUv.y * 3.14159 + uTime * 0.5) * 0.5 + 0.5;
      vec3 color = mix(uColor1, uColor2, mixFactor);
      float fresnel = pow(1.0 - dot(normalize(vPosition), vec3(0.0, 0.0, 1.0)), 2.0);
      color += fresnel * 0.3;
      gl_FragColor = vec4(color, 0.85);
    }
  `;

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.8, 64]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function GlassSphere() {
  return (
    <mesh>
      <sphereGeometry args={[1.2, 64, 64]} />
      <MeshTransmissionMaterial
        backside
        samples={4}
        thickness={0.5}
        chromaticAberration={0.1}
        anisotropy={0.3}
        distortion={0.2}
        distortionScale={0.5}
        temporalDistortion={0.1}
        iridescence={1}
        iridescenceIOR={1}
        iridescenceThicknessRange={[0, 1400]}
        color="#e0e7ff"
      />
    </mesh>
  );
}

function FloatingNote({
  symbol,
  pathRadius,
  speed,
  offset,
  yAmplitude,
  size,
  waveFrequency = 2,
}: {
  symbol: string;
  pathRadius: number;
  speed: number;
  offset: number;
  yAmplitude: number;
  size: number;
  waveFrequency?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      const t = state.clock.elapsedTime * speed + offset;
      const wave1 = Math.sin(t * waveFrequency) * 0.3;
      const wave2 = Math.cos(t * waveFrequency * 0.7) * 0.2;
      groupRef.current.position.x = Math.cos(t) * (pathRadius + wave1);
      groupRef.current.position.z = Math.sin(t) * (pathRadius + wave2);
      groupRef.current.position.y = Math.sin(t * waveFrequency) * yAmplitude + Math.cos(t * 1.5) * 0.2;
      groupRef.current.rotation.y = -t;
      groupRef.current.rotation.z = Math.sin(t * 2) * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
        <Text fontSize={size} color="#a5b4fc" anchorX="center" anchorY="middle">
          {symbol}
          <meshBasicMaterial color="#a5b4fc" transparent opacity={0.6} />
        </Text>
      </Float>
    </group>
  );
}

function MelodicWaveLines() {
  const groupRef = useRef<THREE.Group>(null);
  const linesRef = useRef<(THREE.Line | null)[]>([]);
  const lineCount = 12;
  const colors = ["#7dd3fc", "#a5b4fc", "#c4b5fd", "#93c5fd"];

  // Генеруємо геометрії заздалегідь
  const geometries = useMemo(() => {
    return Array.from({ length: lineCount }).map((_, index) => {
      const points: THREE.Vector3[] = [];
      const segments = 100;
      const baseRadius = 2.3 + (index % 4) * 0.15;
      const verticalOffset = ((index - lineCount / 2) / lineCount) * 1.2;
      
      for (let j = 0; j <= segments; j++) {
        const t = (j / segments) * Math.PI * 2;
        const melodicWave = Math.sin(t * 3 + index * 0.5) * 0.15 + Math.sin(t * 5 + index * 0.3) * 0.08 + Math.sin(t * 7) * 0.04;
        const radius = baseRadius + melodicWave;
        const y = verticalOffset + Math.sin(t * 4 + index) * 0.12 + Math.cos(t * 2) * 0.08;
        points.push(new THREE.Vector3(Math.cos(t) * radius, y, Math.sin(t) * radius));
      }
      return new THREE.BufferGeometry().setFromPoints(points);
    });
  }, [lineCount]);

  useFrame((state) => {
    if (groupRef.current) groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    linesRef.current.forEach((line) => {
      if (line?.geometry) {
        const positions = line.geometry.attributes.position.array as Float32Array;
        const time = state.clock.elapsedTime;
        for (let i = 0; i < positions.length; i += 3) {
          const originalY = Math.sin(i * 0.1) * 0.1;
          positions[i + 1] = originalY + Math.sin(time * 2 + i * 0.3) * 0.08;
        }
        line.geometry.attributes.position.needsUpdate = true;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {geometries.map((geo, i) => (
        /* Використовуємо primitive, щоб уникнути конфлікту з SVG <line> */
        <primitive 
          key={i} 
          object={new THREE.Line(geo, new THREE.LineBasicMaterial({
            color: colors[i % colors.length],
            transparent: true,
            opacity: 0.25 + (i % 3) * 0.08,
          }))}
          ref={(el: THREE.Line) => { linesRef.current[i] = el; }}
        />
      ))}
    </group>
  );
}

function Particles({ count = 150 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Викликаємо функцію генерації всередині useMemo
  const { pos, col } = useMemo(() => getParticleData(count), [count]);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.015;
      pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.05;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
        <bufferAttribute attach="attributes-color" args={[col, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.025} vertexColors transparent opacity={0.5} sizeAttenuation />
    </points>
  );
}

function Scene({ isAnalyzing, progress }: { isAnalyzing: boolean; progress: number }) {
  const notes = [
    { symbol: "♪", pathRadius: 2.8, speed: 0.2, offset: 0, yAmplitude: 0.5, size: 1 },
    { symbol: "♫", pathRadius: 3.2, speed: -0.18, offset: Math.PI / 2, yAmplitude: 0.4, size: 0.6 },
    { symbol: "♪", pathRadius: 3.5, speed: 0.15, offset: Math.PI, yAmplitude: 0.6, size: 0.8 },
    { symbol: "♩", pathRadius: 2.5, speed: -0.22, offset: Math.PI * 1.5, yAmplitude: 0.35, size: 0.7 },
    { symbol: "♬", pathRadius: 3.8, speed: 0.12, offset: Math.PI / 4, yAmplitude: 0.45, size: 0.6 },
    { symbol: "♪", pathRadius: 4.0, speed: -0.1, offset: Math.PI / 6, yAmplitude: 0.5, size: 0.7 },
  ];

  const scale = isAnalyzing ? 1.05 + Math.sin(progress * 0.1) * 0.02 : 1;

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 5]} intensity={0.8} />
      <pointLight position={[-10, -10, -5]} intensity={0.4} color="#7dd3fc" />
      <pointLight position={[10, -10, 5]} intensity={0.4} color="#c4b5fd" />
      <group scale={scale}>
        <WaveSphere />
        <GlassSphere />
      </group>
      <MelodicWaveLines />
      {notes.map((note, i) => <FloatingNote key={i} {...note} />)}
      <Particles count={150} />
    </>
  );
}

export default function MusicScene({ isAnalyzing = false, progress = 0 }: { isAnalyzing?: boolean; progress?: number }) {
  return (
    <div className="absolute inset-0">
      <Canvas camera={{ position: [0, 0, 7], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <Scene isAnalyzing={isAnalyzing} progress={progress} />
      </Canvas>
    </div>
  );
}