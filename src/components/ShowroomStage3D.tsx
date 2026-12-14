import React, { Component, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

interface StageProps {
  pointerX: number;
  pointerY: number;
  activeIndex: number;
}

const ArchitecturalRings: React.FC<StageProps> = ({ pointerX, pointerY, activeIndex }) => {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const plinthRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      const targetRotY = pointerX * 0.22 + activeIndex * 0.45;
      const targetRotX = pointerY * 0.08;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        delta * 2.5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        delta * 2.5
      );
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.08;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.12;
    }
    if (plinthRef.current) {
      plinthRef.current.rotation.y = t * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Subtle architectural floor pedestal disc */}
      <mesh ref={plinthRef} position={[0, -2.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.45, 2.5, 64]} />
        <meshStandardMaterial
          color="#D8D1C5"
          transparent
          opacity={0.45}
          roughness={0.8}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Primary diagonal orbital ring */}
      <mesh ref={outerRingRef} position={[0, 0.1, -0.8]} rotation={[1.15, 0.25, 0]}>
        <torusGeometry args={[2.55, 0.008, 16, 120]} />
        <meshStandardMaterial color="#111111" transparent opacity={0.16} roughness={0.4} />
      </mesh>

      {/* Secondary fine brass-stone orbit */}
      <mesh ref={innerRingRef} position={[0, -0.1, -0.5]} rotation={[-0.95, -0.3, 0.2]}>
        <torusGeometry args={[2.05, 0.006, 16, 120]} />
        <meshStandardMaterial color="#8A7E6E" transparent opacity={0.25} roughness={0.3} />
      </mesh>

      {/* Floating minimalist sculptural monoliths for spatial 3D depth */}
      <Float speed={1.6} rotationIntensity={0.4} floatIntensity={0.55}>
        <mesh position={[-2.6, 1.1, -1.3]} rotation={[0.4, 0.7, 0.2]}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial color="#C8BFA8" wireframe transparent opacity={0.42} />
        </mesh>
      </Float>

      <Float speed={1.9} rotationIntensity={0.5} floatIntensity={0.6}>
        <mesh position={[2.55, -0.9, -1.1]} rotation={[0.2, 0.5, 0.6]}>
          <boxGeometry args={[0.18, 0.18, 0.18]} />
          <meshStandardMaterial color="#111111" wireframe transparent opacity={0.2} />
        </mesh>
      </Float>

      <Float speed={1.4} rotationIntensity={0.35} floatIntensity={0.4}>
        <mesh position={[2.1, 1.55, -1.6]}>
          <torusGeometry args={[0.12, 0.015, 12, 48]} />
          <meshStandardMaterial color="#8A7E6E" transparent opacity={0.35} />
        </mesh>
      </Float>
    </group>
  );
};

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[380px] h-[380px] rounded-full border border-[#111111]/10" />
        </div>
      );
    }
    return this.props.children;
  }
}

export const ShowroomStage3D: React.FC<StageProps> = (props) => {
  return (
    <WebGLErrorBoundary>
      <div className="absolute inset-0 pointer-events-none opacity-90">
        <Canvas
          camera={{ position: [0, 0.2, 5.4], fov: 42 }}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={1.1} />
          <directionalLight position={[4, 6, 4]} intensity={0.9} color="#FFFDF8" />
          <ArchitecturalRings {...props} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
