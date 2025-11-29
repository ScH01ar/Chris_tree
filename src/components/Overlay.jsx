import React from 'react'

export default function Overlay({ scattered }) {
    return (
        <div
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                alignItems: 'center',
                paddingBottom: '50px',
                pointerEvents: 'none', // Allow clicks to pass through to Canvas
                zIndex: 10
            }}
        >
            <h1 style={{
                color: '#ffd700',
                fontFamily: 'sans-serif',
                fontWeight: '300',
                letterSpacing: '4px',
                textShadow: '0 0 10px rgba(255, 215, 0, 0.5)',
                userSelect: 'none'
            }}>
                MERRY CHRISTMAS
            </h1>
            <p style={{
                color: 'rgba(255, 255, 255, 0.6)',
                fontFamily: 'sans-serif',
                fontSize: '14px',
                marginTop: '10px',
                userSelect: 'none',
                textAlign: 'center',
                lineHeight: '1.5'
            }}>
                Swipe Down to Scatter • Swipe Up to Gather<br />
                Swipe Left/Right to Rotate
            </p>
        </div>
    )
}
