"use client";

import { Line, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  BackSide,
  CanvasTexture,
  Color,
  DoubleSide,
  Group,
  SRGBColorSpace,
  Vector3,
} from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import GlobeFallback from "./GlobeFallback";

const continents = [
  [
    [-168, 71], [-143, 72], [-128, 57], [-124, 49], [-111, 48], [-98, 53],
    [-83, 45], [-66, 47], [-58, 52], [-81, 25], [-97, 17], [-107, 24],
    [-117, 33], [-126, 40], [-130, 53], [-150, 60],
  ],
  [
    [-81, 12], [-68, 10], [-52, 4], [-35, -8], [-40, -22], [-49, -30],
    [-54, -44], [-68, -55], [-75, -39], [-78, -20],
  ],
  [[-52, 82], [-25, 77], [-35, 60], [-48, 59], [-60, 68]],
  [
    [-11, 36], [3, 43], [18, 37], [31, 31], [42, 12], [50, -12], [39, -27],
    [28, -34], [17, -29], [10, -5], [-2, 5], [-15, 15],
  ],
  [
    [-10, 36], [-8, 53], [3, 59], [12, 55], [22, 61], [34, 69], [51, 70],
    [67, 57], [83, 58], [99, 72], [123, 72], [145, 60], [164, 58],
    [178, 67], [166, 47], [145, 42], [132, 34], [119, 26], [105, 10],
    [92, 12], [82, 27], [67, 24], [56, 35], [43, 40], [33, 35], [25, 43],
    [14, 45], [5, 42],
  ],
  [[112, -11], [130, -12], [151, -20], [154, -31], [142, -39], [124, -35], [114, -25]],
  [[47, -13], [50, -16], [49, -25], [45, -24]],
  [[130, 32], [137, 35], [142, 41], [146, 44], [144, 35], [138, 33]],
];

function createEarthTexture() {
  const map = document.createElement("canvas");
  map.width = 2048;
  map.height = 1024;
  const context = map.getContext("2d");
  if (!context) return null;

  const ocean = context.createLinearGradient(0, 0, 0, map.height);
  ocean.addColorStop(0, "#102e49");
  ocean.addColorStop(0.5, "#14516a");
  ocean.addColorStop(1, "#071c36");
  context.fillStyle = ocean;
  context.fillRect(0, 0, map.width, map.height);

  for (let index = 0; index < continents.length; index += 1) {
    const polygon = continents[index];
    context.beginPath();
    polygon.forEach(([longitude, latitude], pointIndex) => {
      const x = ((longitude + 180) / 360) * map.width;
      const y = ((90 - latitude) / 180) * map.height;
      if (pointIndex === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    context.fillStyle = index % 2 === 0 ? "#638c78" : "#547e71";
    context.fill();
    context.strokeStyle = "rgba(190, 218, 180, .48)";
    context.lineWidth = 2;
    context.stroke();
  }

  context.globalAlpha = 0.1;
  context.strokeStyle = "#b8e4d7";
  context.lineWidth = 1;
  for (let y = 0; y < map.height; y += 42) {
    context.beginPath();
    context.moveTo(0, y);
    context.bezierCurveTo(map.width * 0.32, y - 16, map.width * 0.68, y + 16, map.width, y);
    context.stroke();
  }
  context.globalAlpha = 1;

  const texture = new CanvasTexture(map);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function useEarthTexture() {
  const [texture, setTexture] = useState<CanvasTexture | null>(null);

  useEffect(() => {
    const nextTexture = createEarthTexture();
    setTexture(nextTexture);
    return () => nextTexture?.dispose();
  }, []);

  return texture;
}

function surfacePoint(longitude: number, latitude: number, radius: number) {
  const lon = (longitude * Math.PI) / 180;
  const lat = (latitude * Math.PI) / 180;
  return new Vector3(
    radius * Math.cos(lat) * Math.sin(lon),
    radius * Math.sin(lat),
    radius * Math.cos(lat) * Math.cos(lon),
  );
}

function ConnectionArc({
  from,
  to,
}: {
  from: Vector3;
  to: Vector3;
}) {
  const points = useMemo(() => {
    const middle = from.clone().add(to).normalize().multiplyScalar(1.63);
    const curve = new Vector3();
    const samples: Vector3[] = [];
    for (let index = 0; index <= 36; index += 1) {
      const t = index / 36;
      const inverse = 1 - t;
      curve.set(
        inverse * inverse * from.x + 2 * inverse * t * middle.x + t * t * to.x,
        inverse * inverse * from.y + 2 * inverse * t * middle.y + t * t * to.y,
        inverse * inverse * from.z + 2 * inverse * t * middle.z + t * t * to.z,
      );
      samples.push(curve.clone());
    }
    return samples;
  }, [from, to]);

  return (
    <Line
      points={points}
      color="#7bdcff"
      transparent
      opacity={0.36}
      lineWidth={0.8}
    />
  );
}

function Atmosphere() {
  return (
    <mesh scale={1.075}>
      <sphereGeometry args={[1.5, 64, 64]} />
      <shaderMaterial
        uniforms={{ glowColor: { value: new Color("#3d9fff") } }}
        vertexShader={`
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewPosition = -viewPosition.xyz;
            gl_Position = projectionMatrix * viewPosition;
          }
        `}
        fragmentShader={`
          uniform vec3 glowColor;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            float intensity = pow(0.72 - dot(normalize(vNormal), normalize(vViewPosition)), 2.2);
            gl_FragColor = vec4(glowColor, clamp(intensity * 0.62, 0.0, 0.58));
          }
        `}
        side={BackSide}
        transparent
        blending={AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

function OrbitalRelay({ reducedMotion }: { reducedMotion: boolean }) {
  const relay = useRef<Group>(null);
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    if (reducedMotion || !relay.current) return;
    elapsed.current += delta * 0.14;
    relay.current.position.set(
      Math.cos(elapsed.current) * 2.45,
      Math.sin(elapsed.current) * 0.92,
      Math.sin(elapsed.current) * 0.24,
    );
    relay.current.rotation.z = -elapsed.current;
  });

  return (
    <>
      <Line
        points={Array.from({ length: 121 }, (_, index) => {
          const angle = (index / 120) * Math.PI * 2;
          return new Vector3(
            Math.cos(angle) * 2.45,
            Math.sin(angle) * 0.92,
            Math.sin(angle) * 0.24,
          );
        })}
        color="#84ddff"
        transparent
        opacity={0.18}
        lineWidth={0.7}
      />
      <group ref={relay} position={[2.45, 0, 0]}>
        <mesh>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshBasicMaterial color="#f4ffff" />
        </mesh>
        <mesh scale={2.2}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshBasicMaterial
            color="#69dcff"
            transparent
            opacity={0.18}
            side={DoubleSide}
          />
        </mesh>
        <pointLight color="#67dfff" intensity={1.3} distance={1.6} />
      </group>
    </>
  );
}

function Earth({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<Group>(null);
  const texture = useEarthTexture();
  const connections = useMemo(
    () => [
      [surfacePoint(-100, 38, 1.515), surfacePoint(8, 48, 1.515)],
      [surfacePoint(8, 48, 1.515), surfacePoint(112, -24, 1.515)],
      [surfacePoint(-100, 38, 1.515), surfacePoint(-62, -18, 1.515)],
    ],
    [],
  );
  const nodePositions = useMemo(
    () => [
      surfacePoint(-100, 38, 1.52),
      surfacePoint(8, 48, 1.52),
      surfacePoint(112, -24, 1.52),
      surfacePoint(-62, -18, 1.52),
    ],
    [],
  );

  useFrame((_, delta) => {
    if (!reducedMotion && group.current) group.current.rotation.y += delta * 0.035;
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[1.5, 96, 96]} />
        <meshStandardMaterial
          map={texture ?? undefined}
          color={texture ? "#ffffff" : "#18506c"}
          roughness={0.94}
          metalness={0.02}
        />
      </mesh>
      <Atmosphere />
      {connections.map(([from, to], index) => (
        <ConnectionArc from={from} to={to} key={index} />
      ))}
      {nodePositions.map((position, index) => (
        <group key={index} position={position}>
          <mesh>
            <sphereGeometry args={[0.025, 12, 12]} />
            <meshBasicMaterial color="#c6fff8" />
          </mesh>
          <mesh scale={2.8}>
            <sphereGeometry args={[0.025, 12, 12]} />
            <meshBasicMaterial
              color="#73e8ff"
              transparent
              opacity={0.12}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
      <OrbitalRelay reducedMotion={reducedMotion} />
    </group>
  );
}

function Scene({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<Group>(null);
  const { viewport } = useThree();
  const mobile = viewport.width < 5;
  const planetSize = Math.min(
    viewport.height * 0.37,
    viewport.width * 0.42,
    2.2,
  );
  const scale = planetSize / 1.5;
  const x = mobile ? 0 : viewport.width * 0.22;
  const y = mobile ? -viewport.height * 0.2 : 0;
  const target: [number, number, number] = [x, y, 0];

  return (
    <>
      <color attach="background" args={["#03060d"]} />
      <fog attach="fog" args={["#03060d", 9, 24]} />
      <ambientLight intensity={0.62} color="#8fb9e5" />
      <directionalLight
        position={[-4, 4, 5]}
        intensity={2.1}
        color="#c4e6ff"
      />
      <pointLight position={[4, -2, 3]} intensity={0.48} color="#318bff" />
      <Stars />
      <group ref={group} position={target} scale={scale}>
        <Earth reducedMotion={reducedMotion} />
        <Line
          points={[
            new Vector3(-2.2, 1.05, -0.5),
            new Vector3(-1.6, 1.38, -0.42),
            new Vector3(-0.9, 1.53, -0.3),
          ]}
          color="#74d7ff"
          transparent
          opacity={0.22}
          lineWidth={0.6}
        />
      </group>
      <OrbitControls
        makeDefault
        target={target}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.22}
      />
    </>
  );
}

function Stars() {
  const positions = useMemo(() => {
    let seed = 41;
    return new Float32Array(
      Array.from({ length: 900 }, () => {
        seed = (seed * 16807) % 2147483647;
        const x = (seed / 2147483647 - 0.5) * 26;
        seed = (seed * 16807) % 2147483647;
        const y = (seed / 2147483647 - 0.5) * 16;
        seed = (seed * 16807) % 2147483647;
        const z = -3 - (seed / 2147483647) * 12;
        return [x, y, z];
      }).flat(),
    );
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#c8ddff"
        size={0.022}
        sizeAttenuation
        transparent
        opacity={0.67}
        depthWrite={false}
      />
    </points>
  );
}

export default function EarthExperience() {
  const [reducedMotion, setReducedMotion] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <div
      className="earth-scene"
      role="group"
      aria-label="Interactive Earth visualization. Drag the globe to rotate it."
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 7.2], fov: 44 }}
        gl={{ alpha: false, antialias: true, powerPreference: "high-performance" }}
        fallback={<GlobeFallback />}
      >
        <Scene reducedMotion={reducedMotion} />
      </Canvas>
      <span className="drag-label" aria-hidden="true">
        DRAG TO ROTATE
      </span>
    </div>
  );
}
