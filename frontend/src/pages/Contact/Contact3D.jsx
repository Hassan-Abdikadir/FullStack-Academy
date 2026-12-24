import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial } from '@react-three/drei';

const EarthNode = () => {
    const sphereRef = useRef();
    const coreRef = useRef();

    useFrame((state, delta) => {
        sphereRef.current.rotation.y += delta * 0.15;
        sphereRef.current.rotation.x += delta * 0.05;
        coreRef.current.rotation.y -= delta * 0.1;
    });

    return (
        <group position={[0, 0, 0]}>
            {/* Outer Cyber Wireframe */}
            <Sphere ref={sphereRef} args={[2.2, 32, 32]}>
                <MeshDistortMaterial
                    color="#22c55e"
                    envMapIntensity={0.5}
                    clearcoat={1}
                    clearcoatRoughness={0.1}
                    metalness={0.8}
                    roughness={0.2}
                    distort={0.3}
                    speed={2}
                    wireframe={true}
                    transparent
                    opacity={0.3}
                />
            </Sphere>
            {/* Inner Glowing Core */}
            <Sphere ref={coreRef} args={[2.0, 64, 64]}>
                 <meshStandardMaterial color="#0563f3" transparent opacity={0.6} emissive="#0563f3" emissiveIntensity={0.5} />
            </Sphere>
        </group>
    );
};

export const Contact3DBackground = () => {
    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }}>
            <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
                <ambientLight intensity={0.5} />
                <directionalLight position={[5, 3, 5]} intensity={1.5} color="#00d2ff" />
                <directionalLight position={[-5, -3, -5]} intensity={1} color="#10b981" />
                <EarthNode />
            </Canvas>
        </div>
    );
};
