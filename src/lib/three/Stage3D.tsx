import React, { useEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type {
  Camera3DMotion,
  Scene3DSpec,
  Stage3DPreset,
} from "../../types/storyboard";

export interface Stage3DProps {
  width: number;
  height: number;
  spec: Scene3DSpec;
  accentColor: string;
  secondaryColor: string;
  isDark: boolean;
  durationInFrames: number;
}

const CameraRig: React.FC<{
  motion: Camera3DMotion;
  frame: number;
  fps: number;
  durationInFrames: number;
  speed: number;
  isLandscape: boolean;
}> = ({ motion, frame, fps, durationInFrames, speed, isLandscape }) => {
  const { camera } = useThree();
  const t = (frame / fps) * speed;
  const prog = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateRight: "clamp",
  });
  const baseDist = isLandscape ? 7.4 : 10.6;

  useEffect(() => {
    let x = 0;
    let y = 2.6;
    let z = baseDist;

    switch (motion) {
      case "orbit": {
        const angle = prog * Math.PI * 0.72 - 0.36;
        x = Math.sin(angle) * baseDist;
        z = Math.cos(angle) * baseDist;
        y = 2.5 + Math.sin(t * 0.8) * 0.45;
        break;
      }
      case "dolly-in": {
        const dist = interpolate(prog, [0, 1], [baseDist + 2.4, baseDist - 1.2]);
        x = Math.sin(prog * 0.45) * 1.4;
        y = 2.4 - prog * 0.4;
        z = dist;
        break;
      }
      case "crane-up": {
        y = interpolate(prog, [0, 1], [0.9, 4.6]);
        z = interpolate(prog, [0, 1], [baseDist + 1.0, baseDist - 0.5]);
        x = Math.sin(prog * 0.6) * 1.6;
        break;
      }
      case "pendulum": {
        const angle = Math.sin(t * 0.9) * 0.45;
        x = Math.sin(angle) * baseDist;
        z = Math.cos(angle) * baseDist;
        y = 2.5 + Math.cos(t * 0.7) * 0.3;
        break;
      }
      case "static":
      default: {
        x = 0.8;
        y = 2.5;
        z = baseDist;
        break;
      }
    }

    camera.position.set(x, y, z);
    camera.lookAt(0, 0.25, 0);
    camera.updateProjectionMatrix();
  }, [camera, motion, frame, fps, durationInFrames, speed, isLandscape, baseDist, prog, t]);

  return null;
};

const StudioFloor: React.FC<{ accent: string; isDark: boolean }> = ({ accent, isDark }) => {
  const gridColor = isDark ? accent : "#6B5E53";
  return (
    <group position={[0, -1.65, 0]}>
      <gridHelper args={[16, 16, gridColor, isDark ? "#1E293B" : "#CBD5E1"]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[7.2, 48]} />
        <meshStandardMaterial
          color={isDark ? "#0B1220" : "#E2E8F0"}
          transparent
          opacity={0.42}
          roughness={0.85}
        />
      </mesh>
    </group>
  );
};

const AmbientParticles3D: React.FC<{
  frame: number;
  fps: number;
  accent: string;
  secondary: string;
}> = ({ frame, fps, accent, secondary }) => {
  const t = frame / fps;
  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const angle = i * 2.39996;
        const r = 3.2 + (i % 5) * 0.72;
        const yBase = -1.0 + ((i * 37) % 100) / 22;
        const size = 0.045 + (i % 3) * 0.025;
        return { angle, r, yBase, size, phase: i * 0.7 };
      }),
    []
  );

  return (
    <group>
      {particles.map((pt, idx) => {
        const a = pt.angle + t * 0.14;
        const y = pt.yBase + Math.sin(t * 1.1 + pt.phase) * 0.35;
        const col = idx % 2 === 0 ? accent : secondary;
        return (
          <mesh key={idx} position={[Math.cos(a) * pt.r, y, Math.sin(a) * pt.r]}>
            <octahedronGeometry args={[pt.size, 0]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={0.85}
              transparent
              opacity={0.78}
            />
          </mesh>
        );
      })}
    </group>
  );
};

const BarChart3D: React.FC<{
  frame: number;
  fps: number;
  accent: string;
  secondary: string;
  wireframe: boolean;
  items?: Scene3DSpec["items"];
}> = ({ frame, fps, accent, secondary, wireframe, items }) => {
  const bars = useMemo(() => {
    if (items && items.length > 0) {
      const maxVal = Math.max(...items.map((i) => i.value ?? 50), 1);
      return items.slice(0, 7).map((it, idx) => ({
        h: Math.max(0.55, ((it.value ?? (idx + 1) * 20) / maxVal) * 3.4),
        color: it.color || (idx === items.length - 1 ? accent : secondary),
      }));
    }
    return [
      { h: 1.1, color: secondary },
      { h: 1.75, color: secondary },
      { h: 2.35, color: secondary },
      { h: 2.9, color: accent },
      { h: 3.55, color: accent },
    ];
  }, [items, accent, secondary]);

  const spacing = 1.15;
  const startX = -((bars.length - 1) * spacing) / 2;

  return (
    <group position={[0, -1.55, 0]}>
      {bars.map((bar, idx) => {
        const grow = spring({
          frame: Math.max(0, frame - idx * 5),
          fps,
          config: { damping: 14, stiffness: 120 },
        });
        const curH = Math.max(0.08, bar.h * grow);
        const pulse = 1 + Math.sin(frame / 14 + idx * 0.7) * 0.025;
        return (
          <group key={idx} position={[startX + idx * spacing, curH / 2, 0]}>
            <mesh scale={[1, pulse, 1]}>
              <boxGeometry args={[0.76, curH, 0.76]} />
              <meshStandardMaterial
                color={bar.color}
                roughness={0.22}
                metalness={0.55}
                emissive={bar.color}
                emissiveIntensity={idx === bars.length - 1 ? 0.28 : 0.1}
                wireframe={wireframe}
              />
            </mesh>
            <mesh position={[0, curH / 2 + 0.08, 0]}>
              <boxGeometry args={[0.8, 0.06, 0.8]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive={bar.color}
                emissiveIntensity={0.65}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const GlobeNetwork3D: React.FC<{
  frame: number;
  fps: number;
  accent: string;
  secondary: string;
  wireframe: boolean;
  speed: number;
}> = ({ frame, fps, accent, secondary, wireframe, speed }) => {
  const rotY = (frame / fps) * 0.45 * speed;
  const nodes = useMemo(() => {
    const pts: Array<[number, number, number]> = [];
    const count = 16;
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 2.05;
      pts.push([
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta),
      ]);
    }
    return pts;
  }, []);

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });

  return (
    <group position={[0, 0.35, 0]} scale={0.35 + enter * 0.65} rotation={[0.24, rotY, 0.1]}>
      <mesh>
        <sphereGeometry args={[1.9, 32, 32]} />
        <meshStandardMaterial
          color={secondary}
          roughness={0.35}
          metalness={0.65}
          transparent
          opacity={wireframe ? 0.25 : 0.88}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.98, 22, 16]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.5}
          wireframe
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.2, 0.3, 0]}>
        <torusGeometry args={[2.65, 0.035, 12, 72]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.85} />
      </mesh>
      <mesh rotation={[-Math.PI / 3, -0.4, 0.5]}>
        <torusGeometry args={[2.95, 0.025, 12, 72]} />
        <meshStandardMaterial color="#FFFFFF" emissive={secondary} emissiveIntensity={0.7} />
      </mesh>
      {nodes.map((pos, idx) => {
        const s = 0.09 + Math.sin(frame / 10 + idx) * 0.025;
        return (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[s, 14, 14]} />
            <meshStandardMaterial
              color={idx % 3 === 0 ? "#FFFFFF" : accent}
              emissive={accent}
              emissiveIntensity={0.9}
            />
          </mesh>
        );
      })}
    </group>
  );
};

const FloatingCards3D: React.FC<{
  frame: number;
  fps: number;
  accent: string;
  secondary: string;
  wireframe: boolean;
  speed: number;
  items?: Scene3DSpec["items"];
}> = ({ frame, fps, accent, secondary, wireframe, speed, items }) => {
  const count = Math.max(4, Math.min(7, items?.length ?? 5));
  const t = (frame / fps) * 0.55 * speed;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 100 } });

  return (
    <group position={[0, 0.35, 0]} scale={0.4 + enter * 0.6}>
      {Array.from({ length: count }).map((_, idx) => {
        const angle = (idx / count) * Math.PI * 2 + t;
        const radius = 2.45;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(t * 2 + idx * 1.1) * 0.38;
        const col = items?.[idx]?.color || (idx % 2 === 0 ? accent : secondary);
        return (
          <group key={idx} position={[x, y, z]} rotation={[0, -angle + Math.PI / 2, 0.06]}>
            <mesh>
              <boxGeometry args={[1.45, 2.05, 0.14]} />
              <meshStandardMaterial
                color={col}
                roughness={0.18}
                metalness={0.62}
                emissive={col}
                emissiveIntensity={0.22}
                wireframe={wireframe}
              />
            </mesh>
            <mesh position={[0, 0.55, 0.09]}>
              <boxGeometry args={[0.95, 0.24, 0.04]} />
              <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.45} />
            </mesh>
            <mesh position={[0, -0.1, 0.09]}>
              <boxGeometry args={[1.05, 0.65, 0.04]} />
              <meshStandardMaterial color="#0F172A" roughness={0.4} metalness={0.3} />
            </mesh>
          </group>
        );
      })}
      <mesh>
        <octahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.55}
          metalness={0.8}
          roughness={0.15}
        />
      </mesh>
    </group>
  );
};

const SolarOrbit3D: React.FC<{
  frame: number;
  fps: number;
  accent: string;
  secondary: string;
  wireframe: boolean;
  speed: number;
}> = ({ frame, fps, accent, secondary, wireframe, speed }) => {
  const t = (frame / fps) * speed;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 95 } });
  const orbits = [
    { r: 1.7, tiltX: 0.35, tiltZ: 0.15, spd: 1.35, size: 0.24, color: accent },
    { r: 2.45, tiltX: -0.42, tiltZ: 0.35, spd: -0.95, size: 0.32, color: secondary },
    { r: 3.15, tiltX: 0.22, tiltZ: -0.45, spd: 0.68, size: 0.28, color: "#F8FAFC" },
  ];

  return (
    <group position={[0, 0.35, 0]} scale={0.35 + enter * 0.65}>
      <mesh rotation={[t * 0.3, t * 0.6, 0]}>
        <icosahedronGeometry args={[0.92, 2]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.75}
          roughness={0.2}
          metalness={0.4}
          wireframe={wireframe}
        />
      </mesh>
      {orbits.map((o, idx) => {
        const a = t * o.spd + idx * 2.1;
        return (
          <group key={idx} rotation={[o.tiltX, 0, o.tiltZ]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[o.r, 0.028, 12, 80]} />
              <meshStandardMaterial
                color={o.color}
                emissive={o.color}
                emissiveIntensity={0.55}
              />
            </mesh>
            <mesh position={[Math.cos(a) * o.r, 0, Math.sin(a) * o.r]}>
              <sphereGeometry args={[o.size, 20, 20]} />
              <meshStandardMaterial
                color={o.color}
                emissive={o.color}
                emissiveIntensity={0.45}
                roughness={0.22}
                metalness={0.6}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const CubeMatrix3D: React.FC<{
  frame: number;
  fps: number;
  accent: string;
  secondary: string;
  wireframe: boolean;
  speed: number;
}> = ({ frame, fps, accent, secondary, wireframe, speed }) => {
  const t = (frame / fps) * 2.1 * speed;
  const grid = 5;
  const gap = 0.88;
  const offset = ((grid - 1) * gap) / 2;

  return (
    <group position={[0, -0.35, 0]} rotation={[0.1, t * 0.14, 0]}>
      {Array.from({ length: grid * grid }).map((_, i) => {
        const gx = i % grid;
        const gz = Math.floor(i / grid);
        const dist = Math.hypot(gx - 2, gz - 2);
        const enter = spring({
          frame: Math.max(0, frame - Math.round(dist * 4)),
          fps,
          config: { damping: 14, stiffness: 120 },
        });
        const wave = Math.sin(t - dist * 0.95) * 0.55;
        const h = Math.max(0.25, (1.1 + wave) * enter);
        const isHero = dist < 1.2;
        const col = isHero ? accent : secondary;
        return (
          <mesh
            key={i}
            position={[gx * gap - offset, h / 2 - 0.55, gz * gap - offset]}
          >
            <boxGeometry args={[0.66, h, 0.66]} />
            <meshStandardMaterial
              color={col}
              roughness={0.24}
              metalness={0.58}
              emissive={col}
              emissiveIntensity={isHero ? 0.36 : 0.12}
              wireframe={wireframe}
            />
          </mesh>
        );
      })}
    </group>
  );
};

const IsometricBlocks3D: React.FC<{
  frame: number;
  fps: number;
  accent: string;
  secondary: string;
  wireframe: boolean;
  items?: Scene3DSpec["items"];
}> = ({ frame, fps, accent, secondary, wireframe, items }) => {
  const tiers = Math.max(3, Math.min(6, items?.length ?? 4));
  const rotY = Math.sin(frame / 40) * 0.25 + Math.PI / 4;

  return (
    <group position={[0, -1.25, 0]} rotation={[0, rotY, 0]}>
      {Array.from({ length: tiers }).map((_, idx) => {
        const enter = spring({
          frame: Math.max(0, frame - idx * 7),
          fps,
          config: { damping: 13, stiffness: 110 },
        });
        const size = 3.2 - idx * 0.48;
        const targetY = idx * 0.72 + 0.32;
        const y = interpolate(enter, [0, 1], [targetY + 2.5, targetY]);
        const col =
          items?.[idx]?.color || (idx === tiers - 1 ? accent : idx % 2 === 0 ? secondary : "#334155");
        return (
          <group key={idx} position={[0, y, 0]} scale={[enter, enter, enter]}>
            <mesh>
              <boxGeometry args={[size, 0.52, size]} />
              <meshStandardMaterial
                color={col}
                roughness={0.25}
                metalness={0.52}
                emissive={col}
                emissiveIntensity={idx === tiers - 1 ? 0.32 : 0.12}
                wireframe={wireframe}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const DnaHelix3D: React.FC<{
  frame: number;
  fps: number;
  accent: string;
  secondary: string;
  wireframe: boolean;
  speed: number;
}> = ({ frame, fps, accent, secondary, wireframe, speed }) => {
  const t = (frame / fps) * 1.1 * speed;
  const pairs = 14;
  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 95 } });

  return (
    <group position={[0, 0.2, 0]} rotation={[0.12, t, 0.16]} scale={0.4 + enter * 0.6}>
      {Array.from({ length: pairs }).map((_, i) => {
        const y = (i - (pairs - 1) / 2) * 0.36;
        const angle = i * 0.52;
        const r = 1.25;
        const x1 = Math.cos(angle) * r;
        const z1 = Math.sin(angle) * r;
        const x2 = -x1;
        const z2 = -z1;
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh position={[x1, 0, z1]}>
              <sphereGeometry args={[0.17, 16, 16]} />
              <meshStandardMaterial
                color={accent}
                emissive={accent}
                emissiveIntensity={0.45}
                roughness={0.2}
                metalness={0.5}
                wireframe={wireframe}
              />
            </mesh>
            <mesh position={[x2, 0, z2]}>
              <sphereGeometry args={[0.17, 16, 16]} />
              <meshStandardMaterial
                color={secondary}
                emissive={secondary}
                emissiveIntensity={0.45}
                roughness={0.2}
                metalness={0.5}
                wireframe={wireframe}
              />
            </mesh>
            <mesh rotation={[0, -angle, Math.PI / 2]}>
              <cylinderGeometry args={[0.04, 0.04, r * 2, 10]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.7} roughness={0.25} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const ProductShowcase3D: React.FC<{
  frame: number;
  fps: number;
  accent: string;
  secondary: string;
  wireframe: boolean;
  speed: number;
}> = ({ frame, fps, accent, secondary, wireframe, speed }) => {
  const t = (frame / fps) * speed;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  const hoverY = Math.sin(t * 2.2) * 0.22;

  return (
    <group position={[0, 0.35, 0]} scale={0.35 + enter * 0.65}>
      <mesh position={[0, hoverY, 0]} rotation={[t * 0.45, t * 0.85, t * 0.25]}>
        <torusKnotGeometry args={[1.15, 0.34, 128, 24]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.25}
          metalness={0.82}
          roughness={0.14}
          wireframe={wireframe}
        />
      </mesh>
      <mesh position={[0, -1.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.95, 0.06, 16, 64]} />
        <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.75} />
      </mesh>
      <mesh position={[0, -1.78, 0]}>
        <cylinderGeometry args={[1.9, 2.2, 0.22, 48]} />
        <meshStandardMaterial color="#1E293B" metalness={0.75} roughness={0.25} />
      </mesh>
    </group>
  );
};

const Timeline3D: React.FC<{
  frame: number;
  fps: number;
  accent: string;
  secondary: string;
  wireframe: boolean;
  items?: Scene3DSpec["items"];
}> = ({ frame, fps, accent, secondary, wireframe, items }) => {
  const count = Math.max(4, Math.min(6, items?.length ?? 5));
  const spacing = 1.25;
  const startX = -((count - 1) * spacing) / 2;
  const t = frame / fps;

  return (
    <group position={[0, -0.5, 0]}>
      {/* Glowing ascending energy rail */}
      <mesh position={[0, 0.45, 0]} rotation={[0, 0, 0.24]}>
        <boxGeometry args={[(count - 1) * spacing + 0.6, 0.08, 0.16]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.8} />
      </mesh>
      {Array.from({ length: count }).map((_, idx) => {
        const enter = spring({
          frame: Math.max(0, frame - idx * 6),
          fps,
          config: { damping: 13, stiffness: 115 },
        });
        const x = startX + idx * spacing;
        const y = -0.35 + idx * 0.34;
        const col = items?.[idx]?.color || (idx === count - 1 ? accent : secondary);
        const bob = Math.sin(t * 2.2 + idx) * 0.08;
        return (
          <group key={idx} position={[x, y + bob, 0]} scale={[enter, enter, enter]}>
            <mesh>
              <cylinderGeometry args={[0.42, 0.48, 0.26, 24]} />
              <meshStandardMaterial
                color={col}
                roughness={0.22}
                metalness={0.62}
                emissive={col}
                emissiveIntensity={idx === count - 1 ? 0.38 : 0.16}
                wireframe={wireframe}
              />
            </mesh>
            <mesh position={[0, 0.45, 0]}>
              <octahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive={col}
                emissiveIntensity={0.8}
                metalness={0.7}
                roughness={0.15}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const RadarPulse3D: React.FC<{
  frame: number;
  fps: number;
  accent: string;
  secondary: string;
  wireframe: boolean;
  speed: number;
}> = ({ frame, fps, accent, secondary, wireframe, speed }) => {
  const t = (frame / fps) * 1.45 * speed;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 95 } });
  const targets: Array<[number, number, number]> = [
    [1.45, 0.35, 0.9],
    [-1.2, 0.55, -1.15],
    [0.6, 0.25, -1.7],
    [-1.75, 0.3, 0.65],
  ];

  return (
    <group position={[0, -0.55, 0]} scale={0.4 + enter * 0.6}>
      {[1.0, 1.85, 2.7].map((r, idx) => (
        <mesh key={idx} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.032, 12, 72]} />
          <meshStandardMaterial
            color={idx === 2 ? accent : secondary}
            emissive={idx === 2 ? accent : secondary}
            emissiveIntensity={0.65}
          />
        </mesh>
      ))}
      {/* Rotating radar sweep arm */}
      <group rotation={[0, -t, 0]}>
        <mesh position={[1.35, 0.08, 0]}>
          <boxGeometry args={[2.7, 0.05, 0.14]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.1} />
        </mesh>
      </group>
      {/* Translucent hemisphere dome */}
      <mesh>
        <sphereGeometry args={[2.65, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color={secondary}
          emissive={secondary}
          emissiveIntensity={0.28}
          wireframe={wireframe || true}
          transparent
          opacity={0.38}
        />
      </mesh>
      {/* Central scanner tower */}
      <mesh position={[0, 0.45, 0]}>
        <coneGeometry args={[0.32, 0.95, 16]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.6} metalness={0.7} roughness={0.2} />
      </mesh>
      {/* Pulsing target pings */}
      {targets.map((pos, idx) => {
        const s = 0.12 + Math.sin(t * 2.5 + idx * 1.4) * 0.04;
        return (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[s, 14, 14]} />
            <meshStandardMaterial color="#FFFFFF" emissive={accent} emissiveIntensity={1.0} />
          </mesh>
        );
      })}
    </group>
  );
};

function renderPresetStage(
  preset: Stage3DPreset,
  props: {
    frame: number;
    fps: number;
    accent: string;
    secondary: string;
    wireframe: boolean;
    speed: number;
    items?: Scene3DSpec["items"];
  }
) {
  switch (preset) {
    case "bar-chart-3d":
      return <BarChart3D {...props} />;
    case "globe-network-3d":
      return <GlobeNetwork3D {...props} />;
    case "floating-cards-3d":
      return <FloatingCards3D {...props} />;
    case "solar-orbit-3d":
      return <SolarOrbit3D {...props} />;
    case "isometric-blocks-3d":
      return <IsometricBlocks3D {...props} />;
    case "dna-helix-3d":
      return <DnaHelix3D {...props} />;
    case "product-showcase-3d":
      return <ProductShowcase3D {...props} />;
    case "timeline-3d":
      return <Timeline3D {...props} />;
    case "radar-pulse-3d":
      return <RadarPulse3D {...props} />;
    case "cube-matrix-3d":
    default:
      return <CubeMatrix3D {...props} />;
  }
}

export const Stage3D: React.FC<Stage3DProps> = ({
  width,
  height,
  spec,
  accentColor,
  secondaryColor,
  isDark,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const isLandscape = width > height;
  const speed = spec.speed ?? 1;
  const accent = spec.accentColor || accentColor;
  const secondary = spec.secondaryColor || secondaryColor;
  const wireframe = Boolean(spec.wireframe);
  const cameraMotion: Camera3DMotion = spec.cameraMotion ?? "orbit";
  const preset: Stage3DPreset = spec.preset ?? "cube-matrix-3d";

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ fov: isLandscape ? 42 : 48, near: 0.1, far: 100, position: [0, 2.5, 8.5] }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      style={{ width, height, background: "transparent" }}
    >
      <CameraRig
        motion={cameraMotion}
        frame={frame}
        fps={fps}
        durationInFrames={durationInFrames}
        speed={speed}
        isLandscape={isLandscape}
      />

      <ambientLight intensity={isDark ? 0.55 : 0.85} />
      <directionalLight position={[6, 9, 6]} intensity={1.85} color="#FFF8EB" />
      <directionalLight position={[-7, 4, -5]} intensity={1.15} color={secondary} />
      <pointLight position={[0, 4.5, 4]} intensity={2.2} color={accent} distance={18} />

      <StudioFloor accent={accent} isDark={isDark} />
      <AmbientParticles3D frame={frame} fps={fps} accent={accent} secondary={secondary} />

      {renderPresetStage(preset, {
        frame,
        fps,
        accent,
        secondary,
        wireframe,
        speed,
        items: spec.items,
      })}
    </ThreeCanvas>
  );
};
