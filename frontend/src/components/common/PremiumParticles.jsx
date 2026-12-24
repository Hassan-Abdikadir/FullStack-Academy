import React, { useCallback } from 'react';
import Particles from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

export const PremiumParticles = ({ 
    id = "tsparticles", 
    colors = ["#3b82f6", "#8b5cf6", "#06b6d4", "#ec4899"], 
    particleCount = 50 
}) => {
    const particlesInit = useCallback(async (engine) => {
        await loadSlim(engine);
    }, []);

    return (
        <Particles
            id={id}
            init={particlesInit}
            options={{
                fullScreen: { enable: false },
                background: { color: { value: "transparent" } },
                fpsLimit: 60,
                interactivity: {
                    events: {
                        onHover: { enable: true, mode: "grab" },
                        resize: true,
                    },
                    modes: {
                        grab: { distance: 140, links: { opacity: 0.5 } }
                    },
                },
                particles: {
                    color: { value: colors },
                    links: {
                        color: "#64748b",
                        distance: 150,
                        enable: true,
                        opacity: 0.2,
                        width: 1,
                        triangles: { enable: true, opacity: 0.05 }
                    },
                    move: {
                        direction: "none",
                        enable: true,
                        outModes: { default: "bounce" },
                        random: true,
                        speed: 0.8,
                        straight: false,
                    },
                    number: {
                        density: { enable: true, area: 800 },
                        value: particleCount,
                    },
                    opacity: {
                        value: 0.5,
                        random: true,
                        anim: { enable: true, speed: 1, opacity_min: 0.1, sync: false }
                    },
                    shape: { type: "circle" },
                    size: {
                        value: { min: 1, max: 4 },
                        random: true,
                        anim: { enable: true, speed: 2, size_min: 0.1, sync: false }
                    },
                },
                detectRetina: true,
            }}
            style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                zIndex: 0,
                pointerEvents: "none"
            }}
        />
    );
};
