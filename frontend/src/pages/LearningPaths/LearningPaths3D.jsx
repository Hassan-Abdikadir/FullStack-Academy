import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Grid } from '@react-three/drei';

const InfiniteGrid = () => {
    const gridRef = useRef();

    useFrame((state, delta) => {
        gridRef.current.position.z += delta * 2;
        if (gridRef.current.position.z > 5) {
            gridRef.current.position.z -= 5;
        }
    });

    return (
        <group ref={gridRef}>
            <Grid 
                position={[0, -2, -15]} 
                args={[50, 50]} 
                cellSize={1} 
                cellThickness={1} 
                cellColor="#3b82f6" 
                sectionSize={5} 
                sectionThickness={1.5} 
                sectionColor="#8b5cf6" 
                fadeDistance={25} 
                fadeStrength={2} 
            />
            {/* Top grid for tunnel effect */}
            <Grid 
                position={[0, 2, -15]} 
                rotation={[Math.PI, 0, 0]}
                args={[50, 50]} 
                cellSize={1} 
                cellThickness={1} 
                cellColor="#10b981" 
                sectionSize={5} 
                sectionThickness={1.5} 
                sectionColor="#3b82f6" 
                fadeDistance={25} 
                fadeStrength={2} 
            />
        </group>
    );
};

export const LearningPaths3DBackground = () => {
    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none', opacity: 0.3 }}>
            <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
                <ambientLight intensity={1} />
                <InfiniteGrid />
                <fog attach="fog" args={['#0f172a', 2, 20]} />
            </Canvas>
        </div>
    );
};
