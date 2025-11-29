import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Star({ scattered }) {
    const ref = useRef()

    // Initial position at the top of the tree
    // Tree height is 8, centered at 0, so top is at y=4.
    const initialPos = new THREE.Vector3(0, 4.2, 0)

    // Random scatter position
    const randomPos = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10 + 5, // Keep it somewhat high
        (Math.random() - 0.5) * 10
    )

    useFrame((state, delta) => {
        if (!ref.current) return

        const target = scattered ? randomPos : initialPos

        // Lerp position
        ref.current.position.lerp(target, 1 - Math.exp(-delta * 2))

        // Rotate
        ref.current.rotation.y += delta * 0.5
        ref.current.rotation.z += delta * 0.2
    })

    return (
        <mesh ref={ref} position={initialPos}>
            {/* Golden Sphere - Adjust size here: args={[radius, widthSegments, heightSegments]} */}
            <sphereGeometry args={[0.2, 32, 32]} />
            <meshStandardMaterial
                color="#ffd700"
                emissive="#ffd700"
                emissiveIntensity={2}
                toneMapped={false}
                roughness={0.1}
                metalness={1}
            />
            <pointLight color="#ffd700" intensity={1} distance={5} decay={2} />
        </mesh>
    )
}
