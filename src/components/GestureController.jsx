import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, GestureRecognizer } from '@mediapipe/tasks-vision';

export default function GestureController({ onScatter, onGather, onMove }) {
    const videoRef = useRef(null);
    const [loaded, setLoaded] = useState(false);
    const gestureRecognizerRef = useRef(null);
    const runningMode = "VIDEO";

    useEffect(() => {
        const createGestureRecognizer = async () => {
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
            );
            gestureRecognizerRef.current = await GestureRecognizer.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath:
                        "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task",
                    delegate: "GPU"
                },
                runningMode: runningMode
            });
            setLoaded(true);
        };

        createGestureRecognizer();
    }, []);

    useEffect(() => {
        if (!loaded || !videoRef.current) return;

        let animationFrameId;
        let lastVideoTime = -1;

        const predictWebcam = async () => {
            const video = videoRef.current;
            if (video.currentTime !== lastVideoTime) {
                lastVideoTime = video.currentTime;
                const results = gestureRecognizerRef.current.recognizeForVideo(video, Date.now());

                if (results.gestures.length > 0) {
                    const categoryName = results.gestures[0][0].categoryName;
                    const score = results.gestures[0][0].score;

                    if (score > 0.5) {
                        if (categoryName === "Open_Palm") {
                            onScatter();
                        } else if (categoryName === "Closed_Fist") {
                            onGather();
                        }
                    }
                }

                if (results.landmarks && results.landmarks.length > 0) {
                    // Get the first hand's landmarks
                    const landmarks = results.landmarks[0];
                    // Use the wrist (index 0) or average of all points for stability
                    // Let's use the wrist for simplicity
                    const wrist = landmarks[0];
                    // MediaPipe x is normalized [0, 1]. 
                    // Since we mirrored the video with scaleX(-1), the x coordinate is already flipped visually?
                    // Wait, the video CSS transform doesn't affect the raw data.
                    // Raw data: 0 is left, 1 is right (from camera's perspective).
                    // If user moves hand to THEIR right, camera sees it on LEFT (x near 0).
                    // But we want "Move Right -> Rotate Right".
                    // Let's just pass the raw x and handle logic in App.
                    if (onMove) {
                        onMove(wrist.x);
                    }
                }
            }
            animationFrameId = requestAnimationFrame(predictWebcam);
        };

        const enableCam = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                videoRef.current.srcObject = stream;
                videoRef.current.addEventListener("loadeddata", predictWebcam);
            } catch (err) {
                console.error("Error accessing webcam:", err);
            }
        };

        enableCam();

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const tracks = videoRef.current.srcObject.getTracks();
                tracks.forEach(track => track.stop());
            }
            cancelAnimationFrame(animationFrameId);
        };

    }, [loaded, onScatter, onGather, onMove]);

    return (
        <div style={{ position: 'absolute', bottom: 20, right: 20, zIndex: 1000, pointerEvents: 'none' }}>
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '160px', height: '120px', borderRadius: '8px', opacity: 0.7, transform: 'scaleX(-1)' }}
            />
            {!loaded && <div style={{ color: 'white', fontSize: '12px', textAlign: 'center' }}>Loading Model...</div>}
        </div>
    );
}
