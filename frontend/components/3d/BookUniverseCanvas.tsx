'use client';

import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface UniverseSceneProps {
  scrollProgress?: number;
}

function createCurvedPageGeometry(side: 'left' | 'right', archLift = 0.2): THREE.BufferGeometry {
  const geom = new THREE.PlaneGeometry(1.42, 1.92, 20, 12);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const u = side === 'right' ? (x + 0.71) / 1.42 : (0.71 - x) / 1.42;
    const z = Math.sin(u * Math.PI * 0.92) * archLift + (1 - u) * -0.05;
    pos.setZ(i, z);
    pos.setY(i, pos.getY(i) * (1 - u * 0.025));
  }
  geom.computeVertexNormals();
  return geom;
}

function createFloatingLeafGeometry(): THREE.BufferGeometry {
  const geom = new THREE.PlaneGeometry(0.46, 0.34, 8, 6);
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, Math.sin(x * 3.8) * 0.055 + Math.cos(y * 3.2) * 0.025);
  }
  geom.computeVertexNormals();
  return geom;
}

function createSoftBokehTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(247, 245, 240, 1)');
  g.addColorStop(0.4, 'rgba(118, 85, 232, 0.55)');
  g.addColorStop(1, 'rgba(16, 19, 40, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function AdaptiveMindSculpture({ scrollProgress = 0 }: UniverseSceneProps) {
  const worldRef = useRef<THREE.Group>(null);
  const bookRef = useRef<THREE.Group>(null);
  const paperStreamRef = useRef<THREE.Group>(null);
  const companionRef = useRef<THREE.Group>(null);
  const neuralRef = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);

  const leftPage = useMemo(() => createCurvedPageGeometry('left', 0.2), []);
  const rightPage = useMemo(() => createCurvedPageGeometry('right', 0.2), []);
  const leafGeom = useMemo(() => createFloatingLeafGeometry(), []);
  const bokehTex = useMemo(() => createSoftBokehTexture(), []);

  // Floating paper sheets transforming upward out of the open book
  const paperSpecs = useMemo(
    () => [
      { pos: [-0.85, 0.52, 0.15] as [number, number, number], rot: [0.35, -0.4, 0.22] as [number, number, number], color: '#F7F5F0', scale: 0.9 },
      { pos: [0.78, 0.65, -0.1] as [number, number, number], rot: [-0.28, 0.5, -0.18] as [number, number, number], color: '#A6CDB9', scale: 0.78 },
      { pos: [-0.35, 1.05, 0.3] as [number, number, number], rot: [0.5, 0.25, -0.3] as [number, number, number], color: '#7655E8', scale: 0.68 },
      { pos: [0.42, 1.18, 0.18] as [number, number, number], rot: [-0.45, -0.35, 0.25] as [number, number, number], color: '#486FE8', scale: 0.72 },
      { pos: [0.05, 1.55, -0.22] as [number, number, number], rot: [0.22, 0.6, 0.1] as [number, number, number], color: '#F7F5F0', scale: 0.58 },
    ],
    []
  );

  // Delicate neural graph connecting transformed leaves into organized thought
  const { neuralNodes, neuralLines } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 18; i++) {
      const y = 0.25 + (i / 18) * 1.95;
      const r = 0.5 + Math.sin((i / 18) * Math.PI) * 1.25;
      const th = golden * i * 1.45;
      pts.push(new THREE.Vector3(Math.cos(th) * r, y - 0.35, Math.sin(th) * r * 0.65));
    }
    const segs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (pts[i].distanceTo(pts[j]) < 1.15) {
          segs.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
        }
      }
    }
    return { neuralNodes: pts, neuralLines: new Float32Array(segs) };
  }, []);

  // Deterministic atmospheric particles
  const particlePositions = useMemo(() => {
    const n = 120;
    const arr = new Float32Array(n * 3);
    let seed = 9001;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < n; i++) {
      const ang = rnd() * Math.PI * 2;
      const rad = 0.6 + rnd() * 2.8;
      arr[i * 3] = Math.cos(ang) * rad;
      arr[i * 3 + 1] = (rnd() - 0.35) * 3.2;
      arr[i * 3 + 2] = Math.sin(ang) * rad * 0.7;
    }
    return arr;
  }, []);

  useFrame(({ clock, pointer, camera }) => {
    const t = clock.getElapsedTime();

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.35, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.35 + pointer.y * 0.2 + scrollProgress * 0.3, 0.05);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 6.2 - scrollProgress * 0.65, 0.05);
    camera.lookAt(0, 0.1, 0);

    if (worldRef.current) {
      worldRef.current.rotation.y = THREE.MathUtils.lerp(
        worldRef.current.rotation.y,
        pointer.x * 0.22 + Math.sin(t * 0.22) * 0.1,
        0.04
      );
      worldRef.current.rotation.x = THREE.MathUtils.lerp(
        worldRef.current.rotation.x,
        -pointer.y * 0.1 + scrollProgress * 0.15,
        0.04
      );
    }

    if (bookRef.current) {
      bookRef.current.position.y = -0.35 + Math.sin(t * 0.85) * 0.05;
    }

    if (paperStreamRef.current) {
      paperStreamRef.current.children.forEach((child, idx) => {
        child.position.y = paperSpecs[idx].pos[1] + Math.sin(t * (0.9 + idx * 0.15) + idx) * 0.07;
        child.rotation.z = paperSpecs[idx].rot[2] + Math.sin(t * 0.5 + idx) * 0.06;
      });
    }

    if (companionRef.current) {
      companionRef.current.position.x = 1.48 + Math.cos(t * 0.7) * 0.12;
      companionRef.current.position.y = 0.88 + Math.sin(t * 1.1) * 0.11;
      companionRef.current.rotation.y = t * 0.55;
    }

    if (neuralRef.current) {
      neuralRef.current.rotation.y = t * 0.1;
    }

    if (dustRef.current) {
      dustRef.current.rotation.y = -t * 0.035;
    }
  });

  return (
    <group ref={worldRef}>
      {/* Central Sculptural Open Book */}
      <group ref={bookRef} position={[0, -0.35, 0]} scale={0.84} rotation={[-0.62, 0.06, 0]}>
        <mesh position={[-0.76, 0, -0.065]} rotation={[0, 0.15, 0]}>
          <boxGeometry args={[1.5, 2.02, 0.05]} />
          <meshStandardMaterial color="#171B36" metalness={0.35} roughness={0.42} />
        </mesh>
        <mesh position={[0.76, 0, -0.065]} rotation={[0, -0.15, 0]}>
          <boxGeometry args={[1.5, 2.02, 0.05]} />
          <meshStandardMaterial color="#171B36" metalness={0.35} roughness={0.42} />
        </mesh>

        {/* Precision Spine Binding */}
        <mesh position={[0, 0, -0.045]}>
          <cylinderGeometry args={[0.065, 0.065, 2.02, 16]} />
          <meshStandardMaterial color="#7655E8" emissive="#486FE8" emissiveIntensity={0.45} metalness={0.5} roughness={0.25} />
        </mesh>

        {/* Warm Ivory Arching Folios */}
        <mesh geometry={leftPage} position={[-0.75, 0, 0.02]} rotation={[0, 0.13, 0]}>
          <meshStandardMaterial color="#F7F5F0" emissive="#7655E8" emissiveIntensity={0.08} roughness={0.48} side={THREE.DoubleSide} />
        </mesh>
        <mesh geometry={rightPage} position={[0.75, 0, 0.02]} rotation={[0, -0.13, 0]}>
          <meshStandardMaterial color="#F7F5F0" emissive="#486FE8" emissiveIntensity={0.09} roughness={0.48} side={THREE.DoubleSide} />
        </mesh>

        {/* Sculptural Line Guides on Open Pages */}
        {[-0.55, -0.25, 0.05, 0.35].map((y, idx) => (
          <mesh key={`gl-${idx}`} position={[-0.75, y, 0.22]} rotation={[0, 0.13, 0]}>
            <boxGeometry args={[idx === 1 ? 0.85 : 0.96, 0.036, 0.01]} />
            <meshBasicMaterial color={idx === 1 ? '#7655E8' : '#486FE8'} transparent opacity={idx === 1 ? 0.85 : 0.38} />
          </mesh>
        ))}
        {[-0.45, -0.15, 0.15].map((y, idx) => (
          <mesh key={`gr-${idx}`} position={[0.75, y, 0.22]} rotation={[0, -0.13, 0]}>
            <boxGeometry args={[0.9, 0.036, 0.01]} />
            <meshBasicMaterial color={idx === 1 ? '#A6CDB9' : '#486FE8'} transparent opacity={idx === 1 ? 0.82 : 0.4} />
          </mesh>
        ))}

        <pointLight position={[0, 0.2, 0.95]} intensity={1.9} distance={4.2} color="#F7F5F0" />
      </group>

      {/* Transforming Floating Paper Forms */}
      <group ref={paperStreamRef}>
        {paperSpecs.map((spec, idx) => (
          <mesh
            key={`leaf-${idx}`}
            geometry={leafGeom}
            position={spec.pos}
            rotation={spec.rot}
            scale={spec.scale}
          >
            <meshStandardMaterial
              color={spec.color}
              transparent
              opacity={0.78}
              roughness={0.35}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {/* Delicate Neural Connections & Translucent Layers */}
      <group ref={neuralRef}>
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              array={neuralLines}
              count={neuralLines.length / 3}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#486FE8" transparent opacity={0.38} />
        </lineSegments>

        {neuralNodes.map((vec, i) => (
          <mesh key={`node-${i}`} position={vec}>
            <sphereGeometry args={[i % 3 === 0 ? 0.056 : 0.036, 12, 12]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? '#7655E8' : i % 2 === 0 ? '#A6CDB9' : '#486FE8'}
              emissive={i % 3 === 0 ? '#7655E8' : '#486FE8'}
              emissiveIntensity={0.6}
            />
          </mesh>
        ))}

        {/* Translucent Orbiting Data Arc */}
        <mesh rotation={[Math.PI / 2.3, 0.2, 0]}>
          <torusGeometry args={[2.15, 0.01, 12, 88]} />
          <meshBasicMaterial color="#A6CDB9" transparent opacity={0.3} />
        </mesh>
        <mesh rotation={[Math.PI / 3.2, -0.35, 0.15]}>
          <torusGeometry args={[2.52, 0.008, 12, 88]} />
          <meshBasicMaterial color="#7655E8" transparent opacity={0.32} />
        </mesh>
      </group>

      {/* Sophisticated Minimal AI Companion Ring + Polyhedron */}
      <group ref={companionRef} position={[1.48, 0.88, 0.35]}>
        <mesh>
          <octahedronGeometry args={[0.19, 0]} />
          <meshStandardMaterial color="#A6CDB9" emissive="#7655E8" emissiveIntensity={0.45} metalness={0.65} roughness={0.2} />
        </mesh>
        <mesh scale={1.55} rotation={[0.6, 0.4, 0]}>
          <torusGeometry args={[0.2, 0.01, 10, 48]} />
          <meshBasicMaterial color="#486FE8" transparent opacity={0.55} />
        </mesh>
      </group>

      {/* Soft Atmospheric Light Dust */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={particlePositions}
            count={particlePositions.length / 3}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.095}
          color="#A6CDB9"
          map={bokehTex || undefined}
          transparent
          opacity={0.65}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export const BookUniverseCanvas: React.FC<UniverseSceneProps> = ({ scrollProgress = 0 }) => {
  return (
    <Canvas
      camera={{ position: [0, 0.35, 6.2], fov: 36 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={0.6} color="#F7F5F0" />
      <directionalLight position={[4, 6, 4]} intensity={1.3} color="#F7F5F0" />
      <directionalLight position={[-4, -1, 3]} intensity={0.75} color="#7655E8" />
      <AdaptiveMindSculpture scrollProgress={scrollProgress} />
    </Canvas>
  );
};
