import React, { Suspense, useState, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import Tree from './components/Tree'
import Photos from './components/Photos'
import Star from './components/Star'
import Overlay from './components/Overlay'
import GestureController from './components/GestureController'

export default function App() {
  const [scattered, setScattered] = useState(false)
  const touchStart = useRef({ x: 0, y: 0 })
  const isDragging = useRef(false)

  const handlePointerDown = (e) => {
    touchStart.current = { x: e.clientX, y: e.clientY }
    isDragging.current = true
  }

  const handlePointerMove = (e) => {
    // Only check for swipe gesture if dragging
    if (!isDragging.current) return

    // Check for swipe gesture
    // If dragging vertically significantly, trigger scatter/gather
    const deltaY = e.clientY - touchStart.current.y
    const threshold = 50 // pixels

    if (deltaY > threshold && !scattered) {
      setScattered(true)
    } else if (deltaY < -threshold && scattered) {
      setScattered(false)
    }
  }

  const handlePointerUp = () => {
    isDragging.current = false
  }

  const [rotationSpeed, setRotationSpeed] = useState(0.1) // Default auto-rotation speed

  const handleGestureMove = (x) => {
    // x is 0 (left) to 1 (right) from camera perspective
    // We want:
    // Center (0.5) -> 0 speed (or slow)
    // Left (< 0.5) -> Negative speed (Rotate Left)
    // Right (> 0.5) -> Positive speed (Rotate Right)

    // Note: Camera is mirrored typically? 
    // If I move my hand right, it appears on right of screen (if mirrored).
    // MediaPipe x: 0 is left, 1 is right.
    // Let's assume standard mapping first.

    // Map 0..1 to -2..2 speed
    // But we want a dead zone in middle
    const centeredX = x - 0.5;
    let speed = 0;

    if (Math.abs(centeredX) > 0.1) { // Dead zone of 0.2
      speed = centeredX * 5; // Scale up
    }

    setRotationSpeed(speed);
  }

  return (
    <div
      style={{ width: '100%', height: '100%' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <Canvas dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 0, 15]} fov={50} />
        <OrbitControls
          enablePan={false}
          enableZoom={false} // Disable zoom to prevent interference with swipe
          // Restrict vertical rotation to keep the view stable for vertical swipes
          minPolarAngle={Math.PI / 2 - 0.1}
          maxPolarAngle={Math.PI / 2 + 0.1}
          rotateSpeed={0.5}
        />

        <color attach="background" args={['#050505']} />

        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={1} />

        <Suspense fallback={null}>
          <Star scattered={scattered} />
          <Tree scattered={scattered} rotationSpeed={rotationSpeed} />
          <Photos scattered={scattered} />
        </Suspense>

        <EffectComposer disableNormalPass>
          <Bloom luminanceThreshold={0.2} mipmapBlur intensity={1.5} radius={0.8} />
        </EffectComposer>
      </Canvas>
      <Overlay scattered={scattered} />
      <GestureController
        onScatter={() => setScattered(true)}
        onGather={() => setScattered(false)}
        onMove={handleGestureMove}
      />
    </div>
  )
}
