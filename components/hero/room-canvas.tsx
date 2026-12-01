"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { CanvasTexture, SRGBColorSpace, type Group, type MeshStandardMaterial } from "three";

const clay = { roughness: 0.82, metalness: 0 } as const;

function WindowTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 200;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const sky = ctx.createLinearGradient(0, 0, 0, 200);
    sky.addColorStop(0, "#e7f7f0");
    sky.addColorStop(1, "#b7dccb");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 320, 200);
    ctx.fillStyle = "#7faf98";
    ctx.beginPath();
    ctx.arc(90, 132, 34, Math.PI, 0);
    ctx.arc(160, 118, 48, Math.PI, 0);
    ctx.arc(230, 136, 30, Math.PI, 0);
    ctx.lineTo(268, 176);
    ctx.lineTo(52, 176);
    ctx.fill();
    ctx.fillRect(62, 78, 7, 54);
    ctx.fillRect(236, 88, 6, 44);
    ctx.beginPath();
    ctx.arc(65, 76, 5, 0, Math.PI * 2);
    ctx.arc(239, 86, 4, 0, Math.PI * 2);
    ctx.fill();
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  }, []);

  useEffect(() => () => texture?.dispose(), [texture]);
  if (!texture) return null;
  return <meshBasicMaterial map={texture} toneMapped={false} />;
}

function Girl() {
  const breath = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!breath.current) return;
    const t = clock.elapsedTime;
    breath.current.scale.y = 1 + Math.sin(t * 1.5) * 0.018;
    breath.current.position.y = Math.sin(t * 1.5) * 0.008;
  });

  return (
    <group position={[-0.78, 0.02, -0.15]}>
      <group ref={breath}>
        <mesh position={[0, 0.78, -0.08]}>
          <sphereGeometry args={[0.23, 24, 18]} />
          <meshStandardMaterial color="#9a623f" {...clay} />
        </mesh>
        <mesh position={[0.02, 0.56, -0.2]}>
          <sphereGeometry args={[0.12, 18, 14]} />
          <meshStandardMaterial color="#8d5636" {...clay} />
        </mesh>
        <mesh position={[0, 0.72, 0.06]}>
          <sphereGeometry args={[0.2, 24, 18]} />
          <meshStandardMaterial color="#f2c2a6" {...clay} />
        </mesh>
        <mesh position={[0.08, 0.86, 0.1]} rotation={[0.4, 0, -0.5]} scale={[1.1, 0.45, 0.7]}>
          <sphereGeometry args={[0.12, 16, 12]} />
          <meshStandardMaterial color="#9a623f" {...clay} />
        </mesh>
        <mesh position={[-0.07, 0.74, 0.22]}>
          <sphereGeometry args={[0.026, 12, 10]} />
          <meshStandardMaterial color="#4b5852" roughness={0.4} />
        </mesh>
        <mesh position={[0.07, 0.74, 0.22]}>
          <sphereGeometry args={[0.026, 12, 10]} />
          <meshStandardMaterial color="#4b5852" roughness={0.4} />
        </mesh>
        <mesh position={[-0.1, 0.69, 0.14]}>
          <sphereGeometry args={[0.035, 10, 8]} />
          <meshStandardMaterial color="#f0b0b0" transparent opacity={0.7} />
        </mesh>
        <RoundedBox args={[0.42, 0.46, 0.32]} radius={0.12} smoothness={2} position={[0, 0.28, 0]}>
          <meshStandardMaterial color="#f7f7f5" {...clay} />
        </RoundedBox>
        <mesh position={[-0.24, 0.22, 0.16]} rotation={[0.5, 0, 0.5]}>
          <capsuleGeometry args={[0.055, 0.22, 4, 10]} />
          <meshStandardMaterial color="#f2c2a6" {...clay} />
        </mesh>
        <mesh position={[0.26, 0.2, 0.18]} rotation={[0.7, 0, -0.45]}>
          <capsuleGeometry args={[0.055, 0.2, 4, 10]} />
          <meshStandardMaterial color="#f2c2a6" {...clay} />
        </mesh>
      </group>
    </group>
  );
}

function Cat() {
  const tail = useRef<Group>(null);
  const body = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (tail.current) tail.current.rotation.y = Math.sin(t * 2.1) * 0.45;
    if (tail.current) tail.current.rotation.z = Math.sin(t * 2.1) * 0.15;
    if (body.current) body.current.scale.y = 1 + Math.sin(t * 1.7 + 0.6) * 0.02;
  });

  return (
    <group position={[0.95, 0.02, 0.28]}>
      <group ref={body}>
        <mesh position={[0, 0.22, 0]} scale={[1.15, 0.86, 1]}>
          <sphereGeometry args={[0.24, 24, 18]} />
          <meshStandardMaterial color="#f7f4f0" {...clay} />
        </mesh>
        <mesh position={[-0.02, 0.3, -0.08]} scale={[0.7, 0.35, 0.55]}>
          <sphereGeometry args={[0.2, 16, 12]} />
          <meshStandardMaterial color="#9a958c" {...clay} />
        </mesh>
        <mesh position={[0.08, 0.42, 0.08]}>
          <sphereGeometry args={[0.17, 22, 16]} />
          <meshStandardMaterial color="#f7f4f0" {...clay} />
        </mesh>
        <mesh position={[0.08, 0.5, 0.04]} scale={[1, 0.55, 0.9]}>
          <sphereGeometry args={[0.12, 16, 12]} />
          <meshStandardMaterial color="#8e8a84" {...clay} />
        </mesh>
        <mesh position={[0.0, 0.56, 0.08]} rotation={[0, 0, 0.3]}>
          <coneGeometry args={[0.05, 0.1, 8]} />
          <meshStandardMaterial color="#8e8a84" {...clay} />
        </mesh>
        <mesh position={[0.14, 0.56, 0.08]} rotation={[0, 0, -0.2]}>
          <coneGeometry args={[0.05, 0.1, 8]} />
          <meshStandardMaterial color="#6e6a64" {...clay} />
        </mesh>
        <mesh position={[-0.02, 0.5, 0.12]}>
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshStandardMaterial color="#f7f4f0" {...clay} />
        </mesh>
        <mesh position={[0.16, 0.48, 0.16]}>
          <sphereGeometry args={[0.05, 10, 8]} />
          <meshStandardMaterial color="#f7f4f0" {...clay} />
        </mesh>
        <mesh position={[0.03, 0.44, 0.22]}>
          <sphereGeometry args={[0.016, 8, 8]} />
          <meshStandardMaterial color="#4b5852" />
        </mesh>
        <mesh position={[0.13, 0.44, 0.22]}>
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshStandardMaterial color="#4b5852" />
        </mesh>
        <mesh position={[0.08, 0.4, 0.23]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#e7a0b0" />
        </mesh>
        <mesh position={[0.02, 0.12, 0.16]}>
          <sphereGeometry args={[0.05, 10, 8]} />
          <meshStandardMaterial color="#f7f4f0" {...clay} />
        </mesh>
        <mesh position={[0.16, 0.12, 0.14]}>
          <sphereGeometry args={[0.05, 10, 8]} />
          <meshStandardMaterial color="#f7f4f0" {...clay} />
        </mesh>
      </group>
      <group ref={tail} position={[0.22, 0.22, -0.02]}>
        <mesh position={[0.08, 0.05, 0.02]} rotation={[0.3, 0, -0.7]}>
          <capsuleGeometry args={[0.038, 0.12, 4, 8]} />
          <meshStandardMaterial color="#9a958c" {...clay} />
        </mesh>
        <mesh position={[0.18, 0.14, 0.04]} rotation={[0.2, 0, -1.05]}>
          <capsuleGeometry args={[0.032, 0.1, 4, 8]} />
          <meshStandardMaterial color="#6e6a64" {...clay} />
        </mesh>
        <mesh position={[0.26, 0.22, 0.04]}>
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshStandardMaterial color="#8e8a84" {...clay} />
        </mesh>
      </group>
    </group>
  );
}

function Laptop() {
  return (
    <group position={[0.15, 0.02, 0.18]} rotation={[0, -0.35, 0]}>
      <RoundedBox args={[0.72, 0.045, 0.48]} radius={0.02} smoothness={2} position={[0, 0.04, 0.02]}>
        <meshStandardMaterial color="#7faf98" {...clay} />
      </RoundedBox>
      <group position={[0, 0.28, -0.18]} rotation={[-0.35, 0, 0]}>
        <RoundedBox args={[0.7, 0.46, 0.03]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#98c3af" {...clay} />
        </RoundedBox>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[0.58, 0.34]} />
          <meshStandardMaterial color="#f4fbf7" roughness={0.6} />
        </mesh>
        {[0.08, 0.16, 0.1, 0.22, 0.14].map((h, i) => (
          <mesh key={i} position={[-0.18 + i * 0.09, -0.08 + h / 2, 0.028]}>
            <boxGeometry args={[0.05, h, 0.01]} />
            <meshStandardMaterial color={i % 2 ? "#7faf98" : "#5e8c76"} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Mug() {
  return (
    <group position={[-1.35, 0.08, 0.42]}>
      <mesh>
        <cylinderGeometry args={[0.09, 0.1, 0.16, 16]} />
        <meshStandardMaterial color="#f8f5f2" {...clay} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.04, 12]} />
        <meshStandardMaterial color="#6b4a3a" roughness={0.5} />
      </mesh>
      <mesh position={[0.1, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.05, 0.012, 8, 14, Math.PI]} />
        <meshStandardMaterial color="#e4ddd2" {...clay} />
      </mesh>
    </group>
  );
}

function Lamp({ position, color }: { position: [number, number, number]; color: string }) {
  const orb = useRef<MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (!orb.current) return;
    orb.current.emissiveIntensity = 0.45 + Math.sin(clock.elapsedTime * 1.8 + position[0]) * 0.12;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.09, 0.11, 0.08, 16]} />
        <meshStandardMaterial color="#e7f0ea" {...clay} />
      </mesh>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.1, 20, 16]} />
        <meshStandardMaterial ref={orb} color={color} emissive={color} emissiveIntensity={0.5} roughness={0.35} />
      </mesh>
    </group>
  );
}

function Particles() {
  const group = useRef<Group>(null);
  const seeds = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: Math.sin(i * 1.7) * 1.8,
        y: 0.55 + (i % 5) * 0.28,
        z: Math.cos(i * 1.3) * 1.1,
        color: ["#ffd2e7", "#f8f5f2", "#7faf98", "#f6c7dd"][i % 4],
        phase: i * 0.6,
      })),
    [],
  );

  useFrame(({ clock }) => {
    const nodes = group.current?.children;
    if (!nodes) return;
    const t = clock.elapsedTime;
    nodes.forEach((node, i) => {
      node.position.y = seeds[i].y + Math.sin(t * 0.9 + seeds[i].phase) * 0.1;
    });
  });

  return (
    <group ref={group}>
      {seeds.map((seed, i) => (
        <mesh key={i} position={[seed.x, seed.y, seed.z]}>
          <sphereGeometry args={[0.028 + (i % 3) * 0.008, 8, 8]} />
          <meshStandardMaterial color={seed.color} emissive={seed.color} emissiveIntensity={0.25} />
        </mesh>
      ))}
    </group>
  );
}

function Room() {
  const rig = useRef<Group>(null);
  useFrame(({ pointer }) => {
    const group = rig.current;
    if (!group) return;
    const y = pointer.x * 0.16;
    const x = -pointer.y * 0.06;
    group.rotation.y += (y - group.rotation.y) * 0.06;
    group.rotation.x += (x - group.rotation.x) * 0.06;
  });

  return (
    <group ref={rig} position={[0.05, -0.15, 0]}>
      <mesh position={[0, 1.15, -1.35]}>
        <planeGeometry args={[7.2, 4.2]} />
        <meshStandardMaterial color="#d7efe4" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0.2]}>
        <circleGeometry args={[2.3, 32]} />
        <meshStandardMaterial color="#7faf98" transparent opacity={0.35} />
      </mesh>

      <RoundedBox args={[3.5, 0.16, 2.05]} radius={0.06} smoothness={2} position={[0, 0, 0.15]}>
        <meshStandardMaterial color="#f4efe6" {...clay} />
      </RoundedBox>
      <RoundedBox args={[3.35, 0.08, 1.9]} radius={0.04} smoothness={2} position={[0, -0.1, 0.15]}>
        <meshStandardMaterial color="#e4ddd2" {...clay} />
      </RoundedBox>

      <group position={[1.15, 1.15, -1.2]}>
        <RoundedBox args={[1.35, 0.95, 0.06]} radius={0.06} smoothness={2}>
          <meshStandardMaterial color="#f8f5f2" {...clay} />
        </RoundedBox>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[1.15, 0.75]} />
          <WindowTexture />
        </mesh>
      </group>

      <Girl />
      <Laptop />
      <Cat />
      <Mug />
      <Lamp position={[-1.45, 0.02, 0.15]} color="#ffd2e7" />
      <Lamp position={[1.5, 0.02, 0.55]} color="#ffd2e7" />
      <Lamp position={[1.15, 0.02, -0.35]} color="#c9e8d4" />
      <Particles />
    </group>
  );
}

export default function RoomCanvas({ onReady }: { onReady?: () => void }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance", stencil: false }}
      camera={{ position: [0.55, 1.7, 4.7], fov: 30, near: 0.1, far: 30 }}
      onCreated={({ camera }) => {
        camera.lookAt(0.15, 0.55, 0);
        onReady?.();
      }}
    >
      <color attach="background" args={["#d7efe4"]} />
      <ambientLight intensity={0.92} color="#f3fff8" />
      <directionalLight position={[4, 6, 3]} intensity={1.2} color="#fff8f2" />
      <pointLight position={[-1.4, 0.7, 0.8]} intensity={1.4} distance={4.5} color="#ffd2e7" />
      <pointLight position={[1.5, 0.65, 1]} intensity={1.1} distance={4} color="#ffd2e7" />
      <Room />
    </Canvas>
  );
}
