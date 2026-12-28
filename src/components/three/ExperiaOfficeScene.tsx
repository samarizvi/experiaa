import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment } from '@react-three/drei'
import * as THREE from 'three'
import {
  TEAM_CHARACTERS,
  type CharacterId,
  type WorldExperience,
} from '../../data/experience'
import { OfficeCharacter } from './OfficeCharacter'

interface ExperiaOfficeSceneProps {
  scrollProgress: number
  selectedCharacter: CharacterId | null
  onSelectCharacter: (id: CharacterId) => void
  onHoverCharacter: (id: CharacterId | null) => void
  activeWorld: WorldExperience | null
  decisionMood: 'calm' | 'urgent' | 'bold' | null
  reducedMotion: boolean
}

function Plant({
  position,
  scale = 1,
  potColor = '#83A6A0',
}: {
  position: [number, number, number]
  scale?: number
  potColor?: string
}) {
  return (
    <group position={position} scale={scale}>
      {/* Pot body: height 0.44, top ends cleanly at y = 0.44 */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.23, 0.175, 0.44, 24]} />
        <meshStandardMaterial color={potColor} roughness={0.6} />
      </mesh>
      {/* Rounded ceramic rim collar seated above pot body (no coplanar top cap overlap) */}
      <mesh position={[0, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[0.225, 0.028, 14, 28]} />
        <meshStandardMaterial color={potColor} roughness={0.55} />
      </mesh>
      {/* Soil mound: recessed inside rim, top at y = 0.468, clearly above pot top y = 0.44 */}
      <mesh position={[0, 0.454, 0]} receiveShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.028, 20]} />
        <meshStandardMaterial color="#3B3028" roughness={0.95} />
      </mesh>
      {/* Foliage cluster in muted sage tones */}
      {[
        [0, 0.88, 0, 0.34, 0, 0],
        [-0.18, 0.72, 0.14, 0.24, 0.4, 0.45],
        [0.2, 0.75, -0.1, 0.25, -0.35, -0.35],
        [0.06, 0.7, 0.2, 0.2, 0.5, 0.15],
        [-0.15, 0.78, -0.18, 0.22, -0.4, 0.2],
      ].map(([x, y, z, r, rx, rz], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[rx, 0, rz]} castShadow>
          <sphereGeometry args={[r, 14, 12]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#6E938C' : '#83A6A0'}
            roughness={0.7}
          />
        </mesh>
      ))}
    </group>
  )
}

function PendantLamp({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 2.2, 8]} />
        <meshStandardMaterial color="#1F1B18" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0]} castShadow>
        <coneGeometry args={[0.38, 0.28, 24]} />
        <meshStandardMaterial color={color} roughness={0.44} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <sphereGeometry args={[0.085, 12, 12]} />
        <meshBasicMaterial color="#FFF6DC" />
      </mesh>
    </group>
  )
}

export function ExperiaOfficeScene({
  scrollProgress,
  selectedCharacter,
  onSelectCharacter,
  onHoverCharacter,
  activeWorld,
  decisionMood,
  reducedMotion,
}: ExperiaOfficeSceneProps) {
  const { camera, pointer } = useThree()
  const dirLightRef = useRef<THREE.DirectionalLight>(null)
  const fogRef = useRef<THREE.Fog>(null)
  const bgRef = useRef<THREE.Color>(null)
  const crisisLampRef = useRef<THREE.PointLight>(null)

  const smoothPos = useMemo(() => new THREE.Vector3(0, 2.9, 8.8), [])
  const smoothTarget = useMemo(() => new THREE.Vector3(0, 1.15, -0.2), [])
  const targetColor = useMemo(() => new THREE.Color('#F5EEDC'), [])
  const targetLightColor = useMemo(() => new THREE.Color('#FFF5DF'), [])

  // Camera waypoints across the 6 scroll scenes
  const isMeetScene = scrollProgress >= 0.14 && scrollProgress < 0.36
  const isCrisisScene = scrollProgress >= 0.36 && scrollProgress < 0.56
  const isDecisionScene = scrollProgress >= 0.56 && scrollProgress < 0.72
  const isWorldsScene = scrollProgress >= 0.72

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const p = THREE.MathUtils.clamp(scrollProgress, 0, 1)

    // Smooth camera choreography along the scroll story
    let cx = 0
    let cy = 2.85
    let cz = 8.9
    let tx = 0
    let ty = 1.15
    let tz = -0.3

    if (p < 0.2) {
      // Scene 1 -> 2: glide forward into the studio
      const k = p / 0.2
      cx = THREE.MathUtils.lerp(0.25, -0.35, k)
      cy = THREE.MathUtils.lerp(2.9, 2.25, k)
      cz = THREE.MathUtils.lerp(8.9, 5.4, k)
      tx = THREE.MathUtils.lerp(0, 0.1, k)
      ty = THREE.MathUtils.lerp(1.2, 1.1, k)
      tz = THREE.MathUtils.lerp(-0.4, -0.1, k)
    } else if (p < 0.42) {
      // Scene 2: closer framing on the collaborating team
      const k = (p - 0.2) / 0.22
      cx = THREE.MathUtils.lerp(-0.35, 1.35, k)
      cy = THREE.MathUtils.lerp(2.25, 2.1, k)
      cz = THREE.MathUtils.lerp(5.4, 4.9, k)
      tx = THREE.MathUtils.lerp(0.1, 0.15, k)
      ty = 1.1
      tz = -0.1
    } else if (p < 0.62) {
      // Scene 3: dramatic crisis angle across the table
      const k = (p - 0.42) / 0.2
      cx = THREE.MathUtils.lerp(1.35, -1.5, k)
      cy = THREE.MathUtils.lerp(2.1, 2.55, k)
      cz = THREE.MathUtils.lerp(4.9, 5.5, k)
      tx = THREE.MathUtils.lerp(0.15, 0, k)
      ty = 1.15
      tz = -0.2
    } else if (p < 0.8) {
      // Scene 4 -> 5: pull back wide to showcase the full world
      const k = (p - 0.62) / 0.18
      cx = THREE.MathUtils.lerp(-1.5, 0.3, k)
      cy = THREE.MathUtils.lerp(2.55, 3.6, k)
      cz = THREE.MathUtils.lerp(5.5, 8.6, k)
      tx = 0
      ty = THREE.MathUtils.lerp(1.15, 1.0, k)
      tz = -0.5
    } else {
      // Scene 6: calm wide horizon view
      const k = (p - 0.8) / 0.2
      cx = THREE.MathUtils.lerp(0.3, 0, k)
      cy = THREE.MathUtils.lerp(3.6, 3.15, k)
      cz = THREE.MathUtils.lerp(8.6, 9.8, k)
      tx = 0
      ty = 1.15
      tz = -0.6
    }

    // Subtle mouse parallax
    const parallaxAmt = reducedMotion ? 0 : 0.42
    cx += pointer.x * parallaxAmt
    cy += pointer.y * (parallaxAmt * 0.4)

    smoothPos.lerp(new THREE.Vector3(cx, cy, cz), dt * 3.5)
    smoothTarget.lerp(new THREE.Vector3(tx, ty, tz), dt * 3.5)
    camera.position.copy(smoothPos)
    camera.lookAt(smoothTarget)

    // Dynamic lighting mood shift for Crisis / Decision / Worlds
    if (isWorldsScene && activeWorld) {
      targetColor.set(activeWorld.fogColor)
      targetLightColor.set(activeWorld.lightColor)
    } else if (isCrisisScene) {
      targetColor.set('#EFE0DC')
      targetLightColor.set('#F5B8B1')
    } else if (isDecisionScene && decisionMood) {
      if (decisionMood === 'calm') {
        targetColor.set('#E3ECEA')
        targetLightColor.set('#CFE6E2')
      } else if (decisionMood === 'urgent') {
        targetColor.set('#F3E5D6')
        targetLightColor.set('#F5D28B')
      } else {
        targetColor.set('#E7ECF7')
        targetLightColor.set('#D6E2FB')
      }
    } else {
      targetColor.set('#F5EEDC')
      targetLightColor.set('#FFF5DF')
    }

    if (bgRef.current) bgRef.current.lerp(targetColor, dt * 2.5)
    if (fogRef.current) fogRef.current.color.lerp(targetColor, dt * 2.5)
    if (dirLightRef.current) {
      dirLightRef.current.color.lerp(targetLightColor, dt * 2.5)
      const targetIntensity = isCrisisScene ? 2.1 : 2.55
      dirLightRef.current.intensity = THREE.MathUtils.lerp(
        dirLightRef.current.intensity,
        targetIntensity,
        dt * 2.5
      )
    }

    if (crisisLampRef.current) {
      const base = isCrisisScene
        ? 2.6 + Math.sin(state.clock.elapsedTime * 3.6) * 0.75
        : 0
      crisisLampRef.current.intensity = THREE.MathUtils.lerp(
        crisisLampRef.current.intensity,
        base,
        dt * 4
      )
    }
  })

  return (
    <>
      <color ref={bgRef} attach="background" args={['#F5EEDC']} />
      <fog ref={fogRef} attach="fog" args={['#F5EEDC', 13, 28]} />

      {/* Warm bright sunlit lighting */}
      <hemisphereLight args={['#FFF9EE', '#D8C7AB', 1.38]} />
      <directionalLight
        ref={dirLightRef}
        position={[7, 10, 6]}
        intensity={2.55}
        color="#FFF5DF"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={26}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-6, 5, -4]} intensity={0.62} color="#B8D2CC" />
      <pointLight
        ref={crisisLampRef}
        position={[0, 3.2, 0.5]}
        color="#C84B43"
        intensity={0}
        distance={11}
      />

      <Environment preset="apartment" environmentIntensity={0.42} />

      {/* Floor (y = 0) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#DFC6A6" roughness={0.78} />
      </mesh>
      {/* Large woven muted sage/cream rug beneath central team (clearly separated above floor) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.012, 0]} receiveShadow>
        <planeGeometry args={[5.4, 3.8]} />
        <meshStandardMaterial color="#D8E2DE" roughness={0.94} />
      </mesh>
      {/* Subtle cobalt rug border accent (clearly separated above rug) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.02, 0]} receiveShadow>
        <ringGeometry args={[2.08, 2.16, 4]} />
        <meshStandardMaterial color="#2449A5" roughness={0.9} transparent opacity={0.22} />
      </mesh>

      {/* Back Architectural Wall (front face at z = -3.775) */}
      <mesh position={[0, 2.8, -3.9]} receiveShadow>
        <boxGeometry args={[18, 5.6, 0.25]} />
        <meshStandardMaterial color="#F5EEDC" roughness={0.88} />
      </mesh>
      {/* Warm cream baseboard along back wall base */}
      <mesh position={[0, 0.22, -3.75]} receiveShadow>
        <boxGeometry args={[18, 0.44, 0.04]} />
        <meshStandardMaterial color="#E6DAC2" roughness={0.82} />
      </mesh>

      {/* Tall sunlit windows on back wall */}
      {[-4.2, -1.6, 1.0].map((wx, i) => (
        <group key={i} position={[wx, 2.65, -3.72]}>
          {/* Window glow pane (clearly ahead of wall face) */}
          <mesh>
            <planeGeometry args={[1.65, 2.75]} />
            <meshBasicMaterial color={isCrisisScene ? '#F7D2CC' : '#FFFBF0'} />
          </mesh>
          {/* Minimal oak frame */}
          <mesh position={[-0.84, 0, 0.04]}>
            <boxGeometry args={[0.07, 2.88, 0.08]} />
            <meshStandardMaterial color="#8A6646" roughness={0.6} />
          </mesh>
          <mesh position={[0.84, 0, 0.04]}>
            <boxGeometry args={[0.07, 2.88, 0.08]} />
            <meshStandardMaterial color="#8A6646" roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.4, 0.04]}>
            <boxGeometry args={[1.76, 0.08, 0.08]} />
            <meshStandardMaterial color="#8A6646" roughness={0.6} />
          </mesh>
          <mesh position={[0, -1.4, 0.04]}>
            <boxGeometry args={[1.76, 0.08, 0.08]} />
            <meshStandardMaterial color="#8A6646" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <boxGeometry args={[1.65, 0.04, 0.05]} />
            <meshStandardMaterial color="#8A6646" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Graphic wall art composition (cobalt + butter yellow + cream with clear Z separation) */}
      <mesh position={[4.5, 2.5, -3.72]} receiveShadow>
        <boxGeometry args={[2.9, 2.1, 0.05]} />
        <meshStandardMaterial color="#2449A5" roughness={0.76} />
      </mesh>
      <mesh position={[4.5, 2.5, -3.67]}>
        <boxGeometry args={[1.1, 0.75, 0.024]} />
        <meshStandardMaterial color="#F2D477" roughness={0.7} />
      </mesh>
      <mesh position={[3.9, 1.95, -3.66]}>
        <boxGeometry args={[0.7, 0.5, 0.024]} />
        <meshStandardMaterial color="#F5EEDC" roughness={0.7} />
      </mesh>

      {/* Hanging pendant lamps */}
      <PendantLamp position={[-0.4, 3.65, 0.1]} color="#2449A5" />
      <PendantLamp position={[0.9, 3.65, 0.1]} color="#F2D477" />
      <PendantLamp position={[-2.6, 3.7, -0.3]} color="#83A6A0" />

      {/* Central Collaborative Oak Desk (top face at y = 0.80) */}
      <group position={[0.15, 0, 0.2]}>
        <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.08, 1.08]} />
          <meshStandardMaterial color="#BA8F63" roughness={0.55} />
        </mesh>
        {[
          [-0.84, 0.36, -0.42],
          [0.84, 0.36, -0.42],
          [-0.84, 0.36, 0.42],
          [0.84, 0.36, 0.42],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <cylinderGeometry args={[0.045, 0.038, 0.74, 12]} />
            <meshStandardMaterial color="#362E27" roughness={0.6} />
          </mesh>
        ))}
        {/* Blueprint sheet with real thin thickness seated cleanly above desk top */}
        <mesh position={[-0.18, 0.808, 0.04]} rotation={[0, 0.12, 0]} receiveShadow>
          <boxGeometry args={[0.55, 0.008, 0.38]} />
          <meshStandardMaterial color="#F5EEDC" roughness={0.85} />
        </mesh>
        {/* Tablet seated cleanly above desk top (bottom at y = 0.804) */}
        <mesh position={[0.32, 0.814, -0.08]} rotation={[0, -0.25, 0]} castShadow>
          <boxGeometry args={[0.28, 0.02, 0.2]} />
          <meshStandardMaterial color="#2449A5" roughness={0.38} />
        </mesh>
        {/* Coffee mugs seated cleanly above desk top */}
        <mesh position={[-0.65, 0.852, 0.2]} castShadow>
          <cylinderGeometry args={[0.045, 0.042, 0.1, 16]} />
          <meshStandardMaterial color="#C84B43" roughness={0.42} />
        </mesh>
        <mesh position={[0.62, 0.852, 0.22]} castShadow>
          <cylinderGeometry args={[0.045, 0.042, 0.1, 16]} />
          <meshStandardMaterial color="#F2D477" roughness={0.42} />
        </mesh>
      </group>

      {/* Maya's Left Laptop Workstation */}
      <group position={[-2.55, 0, 0.18]} rotation={[0, 0.42, 0]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.07, 0.74]} />
          <meshStandardMaterial color="#C99F72" roughness={0.55} />
        </mesh>
        {[
          [-0.6, 0.35, -0.28],
          [0.6, 0.35, -0.28],
          [-0.6, 0.35, 0.28],
          [0.6, 0.35, 0.28],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <boxGeometry args={[0.06, 0.7, 0.06]} />
            <meshStandardMaterial color="#362E27" roughness={0.6} />
          </mesh>
        ))}
        {/* Open Laptop base */}
        <mesh position={[0, 0.768, -0.02]}>
          <boxGeometry args={[0.42, 0.02, 0.28]} />
          <meshStandardMaterial color="#2A2623" metalness={0.38} roughness={0.32} />
        </mesh>
        {/* Lid + Screen nested together so they remain strictly parallel with clean Z offset */}
        <group position={[0, 0.89, -0.15]} rotation={[-0.25, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.42, 0.26, 0.018]} />
            <meshStandardMaterial color="#2A2623" metalness={0.38} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0, 0.014]}>
            <planeGeometry args={[0.37, 0.21]} />
            <meshBasicMaterial color={isCrisisScene ? '#F7D2CC' : '#DAE5F5'} />
          </mesh>
        </group>
      </group>

      {/* Presentation Notice Board near Noah (front face at z = 0.05) */}
      <group position={[3.15, 0, -1.7]} rotation={[0, -0.58, 0]}>
        {/* Frame legs */}
        <mesh position={[-0.68, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.032, 1.8, 12]} />
          <meshStandardMaterial color="#362E27" roughness={0.5} />
        </mesh>
        <mesh position={[0.68, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.032, 1.8, 12]} />
          <meshStandardMaterial color="#362E27" roughness={0.5} />
        </mesh>
        {/* Board backing panel (front face sits at z = 0.05) */}
        <mesh position={[0, 1.38, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 1.05, 0.06]} />
          <meshStandardMaterial color="#F5EEDC" roughness={0.52} />
        </mesh>
        {/* Thin 3D sticky notes / papers clearly offset forward (back faces at z >= 0.064) */}
        {[
          { x: -0.45, y: 1.56, z: 0.068, col: '#C84B43', w: 0.24, h: 0.2 },
          { x: -0.14, y: 1.56, z: 0.072, col: '#F2D477', w: 0.24, h: 0.2 },
          { x: 0.18, y: 1.56, z: 0.07, col: '#2449A5', w: 0.24, h: 0.2 },
          { x: -0.36, y: 1.24, z: 0.069, col: '#83A6A0', w: 0.42, h: 0.22 },
          { x: 0.24, y: 1.26, z: 0.073, col: '#F2D477', w: 0.42, h: 0.16 },
          { x: 0.24, y: 1.04, z: 0.071, col: '#2449A5', w: 0.42, h: 0.1 },
        ].map((note, i) => (
          <mesh key={i} position={[note.x, note.y, note.z]} castShadow>
            <boxGeometry args={[note.w, note.h, 0.008]} />
            <meshStandardMaterial color={note.col} roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Indoor Architectural Plants with fixed rim/soil geometry */}
      <Plant position={[-4.55, 0, -2.5]} scale={1.15} potColor="#C84B43" />
      <Plant position={[4.55, 0, -2.3]} scale={1.25} potColor="#2449A5" />
      <Plant position={[4.2, 0, 1.65]} scale={0.95} potColor="#F2D477" />
      <Plant position={[-4.2, 0, 1.8]} scale={0.9} potColor="#83A6A0" />

      {/* Four Interactive 3D Characters */}
      {TEAM_CHARACTERS.map((char) => (
        <OfficeCharacter
          key={char.id}
          character={char}
          isSelected={selectedCharacter === char.id}
          isCrisis={isCrisisScene}
          showLabel={isMeetScene}
          onSelect={onSelectCharacter}
          onHoverChange={onHoverCharacter}
        />
      ))}

      <ContactShadows
        position={[0, 0.004, 0]}
        opacity={0.34}
        scale={16}
        blur={2.2}
        far={5}
        color="#4A3C31"
      />
    </>
  )
}
