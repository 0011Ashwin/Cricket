import React, { useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";

interface SimulationData {
  pitch_length: "short" | "good_length" | "full" | "yorker";
  shot_direction: "cover" | "mid_wicket" | "fine_leg" | "straight";
  aggression_level: "defensive" | "aggressive";
}

interface HologramPitchProps {
  simulation?: SimulationData | null;
}

// -------------------------------------------------------------
// Animated Ball Component
// -------------------------------------------------------------
function AnimatedBall({ simulation }: { simulation: SimulationData }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Animation state variables
  const state = useRef({
    t: 0, // normalized progress time 0 to 1
    phase: "bowling", // "bowling" or "shot"
    startPos: new THREE.Vector3(0, 2, 9), // Bowler release point
    bouncePos: new THREE.Vector3(0, 0, 0),
    contactPos: new THREE.Vector3(0, 0.8, -9), // Batsman contact point
    targetPos: new THREE.Vector3(0, 0, -20), // Ball boundary destination
    speed: 0.02,
  });

  // Re-calculate trajectory coordinates when simulation changes
  useEffect(() => {
    const { pitch_length, shot_direction, aggression_level } = simulation;
    
    // 1. Calculate Bounce Point Z-coordinate
    let bounceZ = 0;
    if (pitch_length === "yorker") bounceZ = -8.0;
    else if (pitch_length === "full") bounceZ = -5.0;
    else if (pitch_length === "good_length") bounceZ = -2.0;
    else if (pitch_length === "short") bounceZ = 2.0;
    
    state.current.bouncePos.set(0, 0.1, bounceZ);

    // 2. Calculate Contact Point (standard bat contact position)
    state.current.contactPos.set(0, 0.8, -9.0);

    // 3. Calculate Shot Target Z and X coordinates
    let targetX = 0;
    let targetY = 0;
    let targetZ = -20;

    if (shot_direction === "cover") {
      targetX = -12;
      targetZ = -15;
    } else if (shot_direction === "mid_wicket") {
      targetX = 12;
      targetZ = -15;
    } else if (shot_direction === "fine_leg") {
      targetX = 8;
      targetZ = 5; // behind stumps
    } else if (shot_direction === "straight") {
      targetX = 0;
      targetZ = -25;
    }

    if (aggression_level === "aggressive") {
      targetY = 4; // High drive / sixer trajectory
      state.current.speed = 0.035; // Faster animation
    } else {
      targetY = 0.1; // Ground shot
      state.current.speed = 0.02; // Slower
    }

    state.current.targetPos.set(targetX, targetY, targetZ);
    
    // Reset animation timer
    state.current.t = 0;
    state.current.phase = "bowling";
  }, [simulation]);

  // Frame loop animation using quadratic curves for natural bounce & hit physics
  useFrame(() => {
    if (!meshRef.current) return;

    state.current.t += state.current.speed;
    
    // Restart animation loop automatically once finished
    if (state.current.t >= 1) {
      state.current.t = 0;
      state.current.phase = state.current.phase === "bowling" ? "shot" : "bowling";
    }

    const t = state.current.t;
    const currentPos = new THREE.Vector3();

    if (state.current.phase === "bowling") {
      // --- BOWLING TRAJECTORY (Bowler -> Bounce -> Bat) ---
      if (t < 0.5) {
        // Curve from release point to the bounce point
        const localT = t * 2;
        currentPos.lerpVectors(state.current.startPos, state.current.bouncePos, localT);
        // Add parabolic height for flight
        currentPos.y += Math.sin(localT * Math.PI) * 0.8;
      } else {
        // Curve from bounce point to bat contact point
        const localT = (t - 0.5) * 2;
        currentPos.lerpVectors(state.current.bouncePos, state.current.contactPos, localT);
        // Add post-bounce rise
        currentPos.y += Math.sin(localT * Math.PI) * 0.4;
      }
    } else {
      // --- SHOT TRAJECTORY (Bat -> Boundary) ---
      currentPos.lerpVectors(state.current.contactPos, state.current.targetPos, t);
      // High parabolic arc for aggressive hits, low drag for defensive drives
      if (simulation.aggression_level === "aggressive") {
        currentPos.y += Math.sin(t * Math.PI) * 3;
      } else {
        currentPos.y += Math.sin(t * Math.PI) * 0.2;
      }
    }

    meshRef.current.position.copy(currentPos);
  });

  const glowingColor = simulation.aggression_level === "aggressive" ? "#ec4899" : "#06b6d4";

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.2, 16, 16]} />
      <meshBasicMaterial color={glowingColor} />
      <pointLight color={glowingColor} intensity={2.0} distance={5} />
    </mesh>
  );
}

// -------------------------------------------------------------
// Pitch HUD Elements (Stumps, Creases, Markings)
// -------------------------------------------------------------
function PitchHUD() {
  return (
    <group>
      {/* Glow ambient base */}
      <gridHelper args={[30, 30, "#06b6d4", "#0891b2"]} position={[0, -0.01, 0]} />

      {/* Cricket Pitch Overlay (Standard Size) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[4, 20]} />
        <meshStandardMaterial 
          color="#020617" 
          transparent 
          opacity={0.7} 
          roughness={0.9}
        />
      </mesh>

      {/* Crease lines at both ends */}
      {/* Bowling crease (Z = 9) */}
      <mesh position={[0, 0.01, 9]}>
        <boxGeometry args={[4, 0.02, 0.05]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
      {/* Popping crease (Z = 7.8) */}
      <mesh position={[0, 0.01, 7.8]}>
        <boxGeometry args={[4, 0.02, 0.05]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>

      {/* Batsman popping crease (Z = -7.8) */}
      <mesh position={[0, 0.01, -7.8]}>
        <boxGeometry args={[4, 0.02, 0.05]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
      {/* Batsman bowling crease (Z = -9) */}
      <mesh position={[0, 0.01, -9]}>
        <boxGeometry args={[4, 0.02, 0.05]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>

      {/* Stumps (Bowler End Z = 9) */}
      <group position={[0, 0, 9]}>
        {/* Three stumps */}
        <mesh position={[-0.2, 0.4, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.8]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.8]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0.2, 0.4, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.8]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.5} />
        </mesh>
        {/* Bail */}
        <mesh position={[0, 0.81, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 0.46]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* Stumps (Batsman End Z = -9) */}
      <group position={[0, 0, -9]}>
        {/* Three stumps */}
        <mesh position={[-0.2, 0.4, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.8]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.8]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.5} />
        </mesh>
        <mesh position={[0.2, 0.4, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.8]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.5} />
        </mesh>
        {/* Bail */}
        <mesh position={[0, 0.81, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 0.46]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={0.5} />
        </mesh>
      </group>
    </group>
  );
}

// -------------------------------------------------------------
// Core Hologram Component
// -------------------------------------------------------------
export default function HologramPitch({ simulation }: HologramPitchProps) {
  // Set default simulation details if none provided (for demo/loading states)
  const defaultSimulation: SimulationData = {
    pitch_length: "good_length",
    shot_direction: "cover",
    aggression_level: "aggressive",
  };

  const activeSimulation = simulation || defaultSimulation;

  return (
    <div className="w-full h-full min-h-[300px] relative bg-black/40 rounded-xl overflow-hidden border border-cyan-950/30">
      {/* 3D Scene */}
      <Canvas
        camera={{ position: [0, 8, 16], fov: 45 }}
        style={{ width: "100%", height: "100%", background: "#020205" }}
      >
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 15, 10]} intensity={1.5} color="#06b6d4" />
        <pointLight position={[-10, 15, -10]} intensity={1.0} color="#ec4899" />
        
        {/* Starfields background for a spatial holographic feel */}
        <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />
        
        {/* Neon Pitch Radar */}
        <PitchHUD />
        
        {/* Dynamic Ball Trajectory */}
        <AnimatedBall simulation={activeSimulation} />

        {/* Orbit Controls for fully immersive pitch camera panning */}
        <OrbitControls 
          enableZoom={true} 
          maxPolarAngle={Math.PI / 2.1} 
          minDistance={5} 
          maxDistance={35}
        />
      </Canvas>

      {/* Hologram Overlay Indicators */}
      <div className="absolute bottom-4 left-4 right-4 pointer-events-none flex items-center justify-between text-[10px] font-mono text-cyan-400/80 bg-black/60 p-2.5 rounded-lg border border-cyan-950/40 backdrop-blur-md">
        <div>
          <span className="text-slate-500 mr-2">PITCH LEN:</span>
          <span className="uppercase text-white font-bold">{activeSimulation.pitch_length}</span>
        </div>
        <div>
          <span className="text-slate-500 mr-2">SHOT DIR:</span>
          <span className="uppercase text-white font-bold">{activeSimulation.shot_direction}</span>
        </div>
        <div>
          <span className="text-slate-500 mr-2">DRIVE:</span>
          <span className="uppercase font-bold text-pink-400">{activeSimulation.aggression_level}</span>
        </div>
      </div>

      <div className="absolute top-4 right-4 pointer-events-none px-2 py-0.5 border border-cyan-500/20 bg-cyan-950/30 text-[8px] font-black tracking-widest text-cyan-400 rounded uppercase animate-pulse">
        Hologram Enabled
      </div>
    </div>
  );
}
