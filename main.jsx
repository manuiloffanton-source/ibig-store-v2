import React from 'react'
import { createRoot } from 'react-dom/client'
import { ShaderGradientCanvas, ShaderGradient } from '@shadergradient/react'

const motion = matchMedia('(prefers-reduced-motion: reduce)')
const mobile = matchMedia('(pointer: coarse), (max-width: 800px)')
const mount = document.createElement('div')
mount.style.height = '100%'
document.getElementById('background').prepend(mount)
const root = createRoot(mount)

// Liquid Form — adapted from ShaderGradient's Cotton Candy preset.
function render() {
  root.render(motion.matches || mobile.matches || document.hidden ? null :
    <ShaderGradientCanvas pixelDensity={0.75} pointerEvents="none">
      <ShaderGradient
        type="waterPlane" animate="on"
        color1="#98d9ff" color2="#dce1ff" color3="#fbfdff"
        positionX={0} positionY={1.8} positionZ={0}
        rotationX={0} rotationY={0} rotationZ={-90}
        cAzimuthAngle={180} cDistance={2.9} cPolarAngle={120}
        uAmplitude={0.32} uDensity={1.55} uFrequency={5.5}
        uSpeed={0.22} uStrength={3.8} uTime={0.2}
        brightness={1.16} reflection={0.1} grain="off" lightType="3d"
      />
    </ShaderGradientCanvas>
  )
}
mobile.addEventListener('change', render)
motion.addEventListener('change', render)
document.addEventListener('visibilitychange', render)
render()
