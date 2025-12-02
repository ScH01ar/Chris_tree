import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Particle count: Increase this number for more particles (green/gold dots)
// Warning: Very high values (>10000) may affect performance
const COUNT = 2000
const TREE_HEIGHT = 8
const TREE_RADIUS = 3.5

export default function Tree({ scattered, rotationSpeed = 0.1 }) {
    const mesh = useRef()
    const { positions, colors, targetPositions, randomPositions } = useMemo(() => {
        const positions = new Float32Array(COUNT * 3)
        const colors = new Float32Array(COUNT * 3)
        const targetPositions = new Float32Array(COUNT * 3)
        const randomPositions = new Float32Array(COUNT * 3)

        const color1 = new THREE.Color('#004d25') // Deep Emerald
        const color2 = new THREE.Color('#ffd700') // Gold
        const tempColor = new THREE.Color()

        for (let i = 0; i < COUNT; i++) {
            // Tree shape (Cone)
            // y from -TREE_HEIGHT/2 to TREE_HEIGHT/2
            const y = (Math.random() * TREE_HEIGHT) - (TREE_HEIGHT / 2)
            // radius at y. Top is narrow, bottom is wide.
            // Normalized height 0 (bottom) to 1 (top)
            const hNorm = (y + TREE_HEIGHT / 2) / TREE_HEIGHT
            const r = (1 - hNorm) * TREE_RADIUS * Math.sqrt(Math.random()) // sqrt for uniform distribution
            const theta = Math.random() * Math.PI * 2

            const x = r * Math.cos(theta)
            const z = r * Math.sin(theta)

            targetPositions[i * 3] = x
            targetPositions[i * 3 + 1] = y
            targetPositions[i * 3 + 2] = z

            // Initial positions
            positions[i * 3] = x
            positions[i * 3 + 1] = y
            positions[i * 3 + 2] = z

            // Random scattered positions (Sphere)
            const rScatter = 15 * Math.cbrt(Math.random())
            const thetaScatter = Math.random() * Math.PI * 2
            const phiScatter = Math.acos(2 * Math.random() - 1)

            randomPositions[i * 3] = rScatter * Math.sin(phiScatter) * Math.cos(thetaScatter)
            randomPositions[i * 3 + 1] = rScatter * Math.sin(phiScatter) * Math.sin(thetaScatter)
            randomPositions[i * 3 + 2] = rScatter * Math.cos(phiScatter)

            // Colors
            // Mix green and gold
            const isGold = Math.random() > 0.8
            tempColor.copy(isGold ? color2 : color1)
            if (!isGold) {
                // Add some variation to green
                tempColor.offsetHSL(0, 0, (Math.random() - 0.5) * 0.1)
            }

            colors[i * 3] = tempColor.r
            colors[i * 3 + 1] = tempColor.g
            colors[i * 3 + 2] = tempColor.b
        }

        return { positions, colors, targetPositions, randomPositions }
    }, [])

    useFrame((state, delta) => {
        if (!mesh.current) return

        // Animation logic
        // We want to interpolate current positions towards target (if not scattered) or random (if scattered)
        // But modifying the buffer attribute directly every frame is okay for 3000 particles.

        const target = scattered ? randomPositions : targetPositions
        const current = mesh.current.geometry.attributes.position.array

        // Lerp factor
        const lerp = 1 - Math.exp(-delta * 2) // Smooth ease

        for (let i = 0; i < COUNT * 3; i++) {
            current[i] += (target[i] - current[i]) * lerp
        }

        mesh.current.geometry.attributes.position.needsUpdate = true

        // Rotate tree slowly if not scattered
        if (!scattered) {
            mesh.current.rotation.y += delta * rotationSpeed
        }
    })

    return (
        <points ref={mesh}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={COUNT}
                    array={positions}
                    itemSize={3}
                />
                <bufferAttribute
                    attach="attributes-color"
                    count={COUNT}
                    array={colors}
                    itemSize={3}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.15}
                vertexColors
                transparent
                opacity={0.8}
                sizeAttenuation
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </points>
    )
}
