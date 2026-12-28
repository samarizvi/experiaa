import { useRef, useState } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import type { TeamCharacter } from '../../data/experience'

interface OfficeCharacterProps {
  character: TeamCharacter
  isSelected: boolean
  isCrisis: boolean
  showLabel: boolean
  onSelect: (id: TeamCharacter['id']) => void
  onHoverChange?: (id: TeamCharacter['id'] | null) => void
}

export function OfficeCharacter({
  character,
  isSelected,
  isCrisis,
  showLabel,
  onSelect,
  onHoverChange,
}: OfficeCharacterProps) {
  const groupRef = useRef<THREE.Group>(null)
  const headRef = useRef<THREE.Group>(null)
  const leftArmRef = useRef<THREE.Group>(null)
  const rightArmRef = useRef<THREE.Group>(null)
  const ringRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)

  const seed =
    character.id === 'maya' ? 0 : character.id === 'arjun' ? 1.7 : character.id === 'elena' ? 3.2 : 4.8

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime + seed
    const dt = Math.min(delta, 0.05)

    if (groupRef.current) {
      // Gentle breathing bob
      const targetY =
        (hovered || isSelected ? 0.04 : 0) + Math.sin(t * (isCrisis ? 2.4 : 1.45)) * 0.015
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        character.position[1] + targetY,
        dt * 6
      )

      const targetScale = hovered ? 1.045 : isSelected ? 1.06 : 1
      groupRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        dt * 7
      )
    }

    if (headRef.current) {
      if (character.id === 'maya') {
        headRef.current.rotation.x = 0.22 + Math.sin(t * (isCrisis ? 2.8 : 1.2)) * 0.05
        headRef.current.rotation.y = Math.sin(t * 0.7) * 0.08 + (isCrisis ? 0.22 : 0)
      } else if (character.id === 'arjun' || character.id === 'elena') {
        headRef.current.rotation.x = Math.sin(t * (isCrisis ? 3.1 : 1.8)) * 0.07
        headRef.current.rotation.y =
          Math.cos(t * (isCrisis ? 2.2 : 1.0)) * (isCrisis ? 0.14 : 0.09)
      } else {
        headRef.current.rotation.y = Math.sin(t * 0.9) * 0.14
        headRef.current.rotation.x = -0.05 + Math.sin(t * 1.1) * 0.04
      }
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (character.id === 'maya') {
        // Subtle laptop typing
        leftArmRef.current.rotation.x = -0.85 + Math.sin(t * 5.2) * 0.08
        rightArmRef.current.rotation.x = -0.85 + Math.cos(t * 4.8) * 0.08
      } else if (character.id === 'arjun' || character.id === 'elena') {
        // Conversational gestures
        const amp = isCrisis ? 0.24 : 0.13
        leftArmRef.current.rotation.x = -0.55 + Math.sin(t * 2.1) * amp
        rightArmRef.current.rotation.x = -0.72 + Math.cos(t * 2.5) * amp
        rightArmRef.current.rotation.z = -0.18 + Math.sin(t * 1.6) * 0.08
      } else {
        // Reviewing presentation board
        leftArmRef.current.rotation.x = -0.25 + Math.sin(t * 1.1) * 0.06
        rightArmRef.current.rotation.x = -1.1 + Math.sin(t * 1.4) * 0.12
      }
    }

    if (ringRef.current) {
      const active = hovered || isSelected
      const pulse = active ? 1 + Math.sin(t * 4.5) * 0.06 : isCrisis ? 1 + Math.sin(t * 5) * 0.08 : 1
      ringRef.current.scale.set(pulse, pulse, 1)
    }
  })

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHovered(true)
    onHoverChange?.(character.id)
    document.body.style.cursor = 'pointer'
  }

  const handleOut = () => {
    setHovered(false)
    onHoverChange?.(null)
    document.body.style.cursor = 'auto'
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    onSelect(character.id)
  }

  const isSeated = character.id === 'maya'

  return (
    <group
      ref={groupRef}
      position={[character.position[0], character.position[1], character.position[2]]}
      rotation={[0, character.rotationY, 0]}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
      onClick={handleClick}
    >
      {/* Interactive selection/hover floor ring */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, 0]}
      >
        <ringGeometry args={[0.42, 0.52, 36]} />
        <meshBasicMaterial
          color={isCrisis && !isSelected ? '#C84B43' : character.accent}
          transparent
          opacity={isSelected ? 0.92 : hovered ? 0.72 : isCrisis ? 0.35 : 0.16}
        />
      </mesh>

      {/* Legs / Seated base */}
      {isSeated ? (
        <group position={[0, 0.45, 0]}>
          {/* Thighs seated */}
          <mesh position={[-0.12, 0, 0.18]} castShadow>
            <capsuleGeometry args={[0.085, 0.24, 6, 12]} />
            <meshStandardMaterial color={character.pantsColor} roughness={0.78} />
          </mesh>
          <mesh position={[0.12, 0, 0.18]} castShadow>
            <capsuleGeometry args={[0.085, 0.24, 6, 12]} />
            <meshStandardMaterial color={character.pantsColor} roughness={0.78} />
          </mesh>
          {/* Lower legs */}
          <mesh position={[-0.12, -0.22, 0.32]} castShadow>
            <capsuleGeometry args={[0.072, 0.3, 6, 12]} />
            <meshStandardMaterial color={character.pantsColor} roughness={0.78} />
          </mesh>
          <mesh position={[0.12, -0.22, 0.32]} castShadow>
            <capsuleGeometry args={[0.072, 0.3, 6, 12]} />
            <meshStandardMaterial color={character.pantsColor} roughness={0.78} />
          </mesh>
          {/* Shoes */}
          <mesh position={[-0.12, -0.4, 0.36]} castShadow>
            <boxGeometry args={[0.12, 0.07, 0.2]} />
            <meshStandardMaterial color="#FAF4EA" roughness={0.5} />
          </mesh>
          <mesh position={[0.12, -0.4, 0.36]} castShadow>
            <boxGeometry args={[0.12, 0.07, 0.2]} />
            <meshStandardMaterial color="#FAF4EA" roughness={0.5} />
          </mesh>
        </group>
      ) : (
        <group>
          <mesh position={[-0.12, 0.42, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.62, 6, 12]} />
            <meshStandardMaterial color={character.pantsColor} roughness={0.78} />
          </mesh>
          <mesh position={[0.12, 0.42, 0]} castShadow>
            <capsuleGeometry args={[0.085, 0.62, 6, 12]} />
            <meshStandardMaterial color={character.pantsColor} roughness={0.78} />
          </mesh>
          {/* Shoes */}
          <mesh position={[-0.12, 0.05, 0.05]} castShadow>
            <boxGeometry args={[0.12, 0.08, 0.22]} />
            <meshStandardMaterial color="#231C18" roughness={0.55} />
          </mesh>
          <mesh position={[0.12, 0.05, 0.05]} castShadow>
            <boxGeometry args={[0.12, 0.08, 0.22]} />
            <meshStandardMaterial color="#231C18" roughness={0.55} />
          </mesh>
        </group>
      )}

      {/* Upper body */}
      <group position={[0, isSeated ? 0.56 : 0.85, 0]}>
        {/* Torso */}
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.2, 0.32, 8, 16]} />
          <meshStandardMaterial color={character.shirtColor} roughness={0.62} />
        </mesh>

        {/* Subtle collar / scarf accent */}
        <mesh position={[0, 0.54, 0.03]}>
          <torusGeometry args={[0.1, 0.032, 8, 20]} />
          <meshStandardMaterial color="#F5EEDC" roughness={0.7} />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.26, 0.46, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.3, 6, 10]} />
            <meshStandardMaterial color={character.shirtColor} roughness={0.64} />
          </mesh>
          <mesh position={[0, -0.37, 0.02]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color={character.skinColor} roughness={0.58} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.26, 0.46, 0]}>
          <mesh position={[0, -0.18, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.3, 6, 10]} />
            <meshStandardMaterial color={character.shirtColor} roughness={0.64} />
          </mesh>
          <mesh position={[0, -0.37, 0.02]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color={character.skinColor} roughness={0.58} />
          </mesh>
        </group>

        {/* Head & Hair */}
        <group ref={headRef} position={[0, 0.72, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.175, 20, 20]} />
            <meshStandardMaterial color={character.skinColor} roughness={0.52} />
          </mesh>
          {/* Hair cap */}
          <mesh position={[0, 0.055, -0.02]} castShadow>
            <sphereGeometry args={[0.182, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color={character.hairColor} roughness={0.78} />
          </mesh>
          {/* Minimal expressive eyes */}
          <mesh position={[-0.06, 0.015, 0.155]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial color="#1E1714" roughness={0.3} />
          </mesh>
          <mesh position={[0.06, 0.015, 0.155]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial color="#1E1714" roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* Subtle floating name pill in Meet the People scene or on hover */}
      {(showLabel || hovered || isSelected) && (
        <Html
          position={[0, isSeated ? 1.72 : 1.98, 0]}
          center
          distanceFactor={8}
          zIndexRange={[20, 0]}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onSelect(character.id)
            }}
            className="pointer-events-auto whitespace-nowrap px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-wide transition-transform hover:scale-105 cursor-pointer flex items-center gap-1.5 shadow-md"
            style={{
              backgroundColor: isSelected ? character.accent : 'rgba(245, 238, 220, 0.95)',
              color:
                isSelected && character.accent !== '#D6A832' ? '#F5EEDC' : '#1F1B18',
              border: `1px solid ${isSelected ? character.accent : 'rgba(31,27,24,0.14)'}`,
            }}
          >
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: isSelected ? '#FAF4EA' : character.accent }}
            />
            {character.name.split(' ')[0]}
          </button>
        </Html>
      )}
    </group>
  )
}
