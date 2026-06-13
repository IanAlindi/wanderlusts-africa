"use client";

import { MutableRefObject, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";

const BODY = "#24272c";
const BRONZE = "#8c734b";
const TYRE = "#141519";
const GLASS = "#0c0e11";

function Wheel({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.36, 0.36, 0.26, 24]} />
        <meshStandardMaterial color={TYRE} roughness={0.85} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.001, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.28, 18]} />
        <meshStandardMaterial color={BRONZE} roughness={0.35} metalness={0.8} />
      </mesh>
    </group>
  );
}

function Vehicle({ progress }: { progress: MutableRefObject<number> }) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const p = progress.current; // 0..1
    const target = 0.6 - p * Math.PI * 1.4; // turn as you scroll
    group.current.rotation.y +=
      (target - group.current.rotation.y) * 0.08;
    // gentle float
    group.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.8) * 0.04;
  });

  return (
    <group ref={group} position={[0, 0, 0]}>
      {/* main body */}
      <mesh position={[0, 0.78, 0]} castShadow>
        <boxGeometry args={[2.5, 0.72, 1.25]} />
        <meshStandardMaterial color={BODY} roughness={0.5} metalness={0.45} />
      </mesh>
      {/* lower chassis */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[2.45, 0.3, 1.15]} />
        <meshStandardMaterial color={"#1a1c20"} roughness={0.7} metalness={0.3} />
      </mesh>
      {/* cabin */}
      <mesh position={[-0.35, 1.28, 0]} castShadow>
        <boxGeometry args={[1.35, 0.62, 1.18]} />
        <meshStandardMaterial color={BODY} roughness={0.5} metalness={0.45} />
      </mesh>
      {/* windscreen / window band */}
      <mesh position={[-0.35, 1.28, 0]}>
        <boxGeometry args={[1.37, 0.4, 1.2]} />
        <meshStandardMaterial color={GLASS} roughness={0.2} metalness={0.6} />
      </mesh>
      {/* bonnet step */}
      <mesh position={[0.95, 0.98, 0]} castShadow>
        <boxGeometry args={[0.7, 0.18, 1.2]} />
        <meshStandardMaterial color={BODY} roughness={0.5} metalness={0.45} />
      </mesh>
      {/* roof rack */}
      <mesh position={[-0.35, 1.63, 0]} castShadow>
        <boxGeometry args={[1.4, 0.07, 1.05]} />
        <meshStandardMaterial color={BRONZE} roughness={0.4} metalness={0.75} />
      </mesh>
      {/* bull bar */}
      <mesh position={[1.32, 0.62, 0]} castShadow>
        <boxGeometry args={[0.1, 0.42, 1.15]} />
        <meshStandardMaterial color={BRONZE} roughness={0.4} metalness={0.75} />
      </mesh>
      {/* snorkel */}
      <mesh position={[0.55, 1.0, 0.62]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 1.0, 12]} />
        <meshStandardMaterial color={"#1a1c20"} roughness={0.6} metalness={0.4} />
      </mesh>
      {/* headlights */}
      <mesh position={[1.27, 0.78, 0.38]}>
        <cylinderGeometry args={[0.1, 0.1, 0.06, 16]} />
        <meshStandardMaterial
          color={"#f3e6c8"}
          emissive={"#d9c08a"}
          emissiveIntensity={0.5}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[1.27, 0.78, -0.38]}>
        <cylinderGeometry args={[0.1, 0.1, 0.06, 16]} />
        <meshStandardMaterial
          color={"#f3e6c8"}
          emissive={"#d9c08a"}
          emissiveIntensity={0.5}
          roughness={0.3}
        />
      </mesh>

      {/* wheels */}
      <Wheel position={[0.85, 0.36, 0.62]} />
      <Wheel position={[0.85, 0.36, -0.62]} />
      <Wheel position={[-0.85, 0.36, 0.62]} />
      <Wheel position={[-0.85, 0.36, -0.62]} />
    </group>
  );
}

export default function FleetScene({
  progress,
}: {
  progress: MutableRefObject<number>;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [4.2, 2.3, 5], fov: 34 }}
      gl={{ alpha: true, antialias: true }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-6, 3, -4]} intensity={0.7} color={BRONZE} />
      <group position={[0, -0.6, 0]}>
        <Vehicle progress={progress} />
        <ContactShadows
          position={[0, 0, 0]}
          opacity={0.45}
          scale={9}
          blur={2.2}
          far={4}
          color="#1a1a1a"
        />
      </group>
    </Canvas>
  );
}
