import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Octahedron, Float, Environment } from '@react-three/drei';

const PremiumGem = () => {
    const gemRef = useRef();

    useFrame((state, delta) => {
        gemRef.current.rotation.y += delta * 0.3;
        gemRef.current.rotation.x += delta * 0.2;
    });

    return (
        <Float speed={2.5} rotationIntensity={1.5} floatIntensity={2}>
            <Octahedron ref={gemRef} args={[2.5, 0]}>
                <meshPhysicalMaterial
                    color="#facc15" 
                    emissive="#ca8a04"
                    emissiveIntensity={0.3}
                    roughness={0}
                    metalness={1}
                    clearcoat={1}
                    clearcoatRoughness={0.1}
                    transmission={0.9}
                    ior={2.4}
                    thickness={2}
                />
            </Octahedron>
        </Float>
    );
};

export const Pricing3DBackground = () => {
    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' }}>
            <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
                <ambientLight intensity={0.5} />
                <directionalLight position={[5, 5, 5]} intensity={2} color="#ffffff" />
                <directionalLight position={[-5, -5, -5]} intensity={1} color="#facc15" />
                <PremiumGem />
                <Environment preset="city" />
            </Canvas>
        </div>
    );
};
