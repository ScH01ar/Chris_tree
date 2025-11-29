import React, { useMemo, useRef, useState } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

const PHOTO_COUNT = 12
const TREE_HEIGHT = 8
const TREE_RADIUS = 3.5

function Photo({ position, rotation, scattered, targetPos, randomPos, url }) {
    const ref = useRef()
    const texture = useTexture(url)

    useFrame((state, delta) => {
        if (!ref.current) return

        const target = scattered ? randomPos : targetPos

        // Lerp position
        ref.current.position.lerp(target, 1 - Math.exp(-delta * 2))

        // Rotate
        if (scattered) {
            // Look at camera when scattered so user can see the photo
            ref.current.lookAt(state.camera.position)
        } else {
            ref.current.lookAt(0, ref.current.position.y, 0)
        }
    })

    return (
        <mesh ref={ref} position={position} rotation={rotation}>
            {/* Adjust the size of the photos here: args={[width, height]} */}
            <planeGeometry args={[0.4, 0.5]} />
            {/* 
         Brightness adjustment:
         - emissive: color of the glow (white preserves original colors)
         - emissiveIntensity: strength of the glow (increase to make brighter)
      */}
            <meshStandardMaterial
                map={texture}
                emissiveMap={texture}
                emissive="white"
                emissiveIntensity={0.5}
                side={THREE.DoubleSide}
                transparent
            />
        </mesh>
    )
}

export default function Photos({ scattered }) {
    const photos = useMemo(() => {
        const items = []
        // Total number of images you have in the public/photos folder
        const TOTAL_IMAGES = 5

        for (let i = 0; i < PHOTO_COUNT; i++) {
            // Distribute on tree surface
            const y = (Math.random() * TREE_HEIGHT * 0.8) - (TREE_HEIGHT / 2) + 0.5
            const hNorm = (y + TREE_HEIGHT / 2) / TREE_HEIGHT
            const r = (1 - hNorm) * TREE_RADIUS * 0.9
            const theta = (i / PHOTO_COUNT) * Math.PI * 2 + (Math.random() * 0.5)

            const x = r * Math.cos(theta)
            const z = r * Math.sin(theta)

            const targetPos = new THREE.Vector3(x, y, z)

            // Scatter towards the camera (z > 0) and center
            // Camera is at z=15. Tree is at 0.
            // We want them to float in front of the tree.
            const randomPos = new THREE.Vector3(
                (Math.random() - 0.5) * 6, // x: -3 to 3
                (Math.random() - 0.5) * 6, // y: -3 to 3
                5 + Math.random() * 5      // z: 5 to 10 (closer to camera)
            )

            // Cycle through available images
            const imgIndex = (i % TOTAL_IMAGES) + 1
            const url = `/photos/${imgIndex}.png`

            items.push({
                id: i,
                initialPos: targetPos,
                targetPos: targetPos,
                randomPos: randomPos,
                url: url
            })
        }
        return items
    }, [])

    return (
        <group>
            {photos.map((photo) => (
                <Photo
                    key={photo.id}
                    position={photo.initialPos}
                    targetPos={photo.targetPos}
                    randomPos={photo.randomPos}
                    scattered={scattered}
                    url={photo.url}
                />
            ))}
        </group>
    )
}
