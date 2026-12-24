import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['favicon.ico', 'robots.txt'],
            workbox: {
                // Increase the limit to handle large JS bundles
                maximumFileSizeToCacheInBytes: 6 * 1024 * 1024, // 6 MB
                globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}']
            },
            manifest: {
                name: 'Digital Education System',
                short_name: 'DigitalEdu',
                description: 'Comprehensive Cross-Platform Digital Learning Ecosystem',
                theme_color: '#020617',
                background_color: '#020617',
                display: 'standalone',
                orientation: 'any',
                start_url: '/',
                icons: [
                    {
                        src: '/src/assets/digital-image.png',
                        sizes: '192x192',
                        type: 'image/png',
                        purpose: 'any maskable'
                    },
                    {
                        src: '/src/assets/digital-image.png',
                        sizes: '512x512',
                        type: 'image/png',
                        purpose: 'any maskable'
                    }
                ]
            }
        })
    ],
    server: {
        port: 3000,
        strictPort: true,
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    'vendor-react': ['react', 'react-dom', 'react-router-dom'],
                    'vendor-motion': ['framer-motion'],
                    'vendor-charts': ['recharts'],
                    'vendor-three': ['three', '@react-three/fiber', '@react-three/drei'],
                    'vendor-socket': ['socket.io-client'],
                    'vendor-ui': ['lucide-react', 'react-hot-toast'],
                }
            }
        },
        chunkSizeWarningLimit: 1000
    }
})
