import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Icosahedron, Float } from '@react-three/drei';

const FloatingGeometry = () => {
    const meshRef = useRef();

    useFrame((state, delta) => {
        meshRef.current.rotation.x += delta * 0.1;
        meshRef.current.rotation.y += delta * 0.2;
    });

    return (
        <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
            <Icosahedron ref={meshRef} args={[2.5, 0]} position={[0, 0, -2]}>
                <meshPhysicalMaterial
                    color="#8b5cf6"
                    emissive="#3b82f6"
                    emissiveIntensity={0.3}
                    transmission={0.9}
                    opacity={1}
                    metalness={0.2}
                    roughness={0.1}
                    ior={1.5}
                    thickness={1.5}
                    specularIntensity={1}
                    clearcoat={1}
                />
            </Icosahedron>
        </Float>
    );
};

export const Instructors3DBackground = () => {
    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }}>
            <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
                <ambientLight intensity={0.5} />
                <directionalLight position={[10, 10, 5]} intensity={2} color="#00d2ff" />
                <directionalLight position={[-10, -10, -5]} intensity={1.5} color="#a855f7" />
                <FloatingGeometry />
            </Canvas>
        </div>
    );
};
