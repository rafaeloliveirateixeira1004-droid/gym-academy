import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import {
  CanvasTexture, MeshStandardMaterial, PMREMGenerator, RepeatWrapping, SRGBColorSpace, Texture, AdditiveBlending, MeshBasicMaterial,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Textura procedural de piso emborrachado (placas 1 m com grânulos coloridos). */
function makeFloorTexture(): Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1d1f23';
  g.fillRect(0, 0, 512, 512);
  // grânulos de EPDM
  const flecks = ['#2b2e34', '#34373e', '#3d2a2a', '#28313d', '#3a3524'];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = flecks[(rnd() * flecks.length) | 0];
    g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 2, 1 + rnd() * 2);
  }
  // juntas das placas (2x2 placas por textura)
  g.strokeStyle = '#111215';
  g.lineWidth = 3;
  for (const v of [0, 256, 512]) {
    g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 512); g.stroke();
    g.beginPath(); g.moveTo(0, v); g.lineTo(512, v); g.stroke();
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function makeSpotTexture(): Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grd.addColorStop(0, 'rgba(255,240,220,0.22)');
  grd.addColorStop(0.6, 'rgba(255,240,220,0.08)');
  grd.addColorStop(1, 'rgba(255,240,220,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function makeWallTexture(): Texture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#25282e';
  g.fillRect(0, 0, 1024, 256);
  for (let x = 0; x < 1024; x += 128) {
    g.fillStyle = x % 256 === 0 ? '#2a2d34' : '#23262c';
    g.fillRect(x + 2, 0, 124, 256);
  }
  // faixa de destaque
  g.fillStyle = '#c4302b';
  g.fillRect(0, 150, 1024, 10);
  g.fillStyle = '#e8e2d6';
  g.fillRect(0, 166, 1024, 3);
  const t = new CanvasTexture(c);
  t.wrapS = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function Lighting({ shadows = true, size = 3.2 }: { shadows?: boolean; size?: number }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.45;
    return () => {
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return (
    <>
      <hemisphereLight args={['#e9edf7', '#2a241f', 0.7]} />
      <directionalLight
        position={[2.6, 5.2, 3.4]}
        intensity={2.3}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-size}
        shadow-camera-right={size}
        shadow-camera-top={size}
        shadow-camera-bottom={-size}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-3, 3, -4]} intensity={1.1} color="#9fb7ff" />
      <directionalLight position={[-4, 2.5, 3]} intensity={0.45} color="#ffd9b0" />
    </>
  );
}

/** Sala compacta para as demonstrações. */
export function StageRoom({ width = 9, depth = 9 }: { width?: number; depth?: number }) {
  const floorMat = useMemo(() => {
    const t = makeFloorTexture();
    t.repeat.set(width / 2, depth / 2);
    return new MeshStandardMaterial({ map: t, roughness: 0.92, metalness: 0 });
  }, [width, depth]);
  const wallMat = useMemo(() => {
    const t = makeWallTexture();
    t.repeat.set(width / 8, 1);
    return new MeshStandardMaterial({ map: t, roughness: 0.85 });
  }, [width]);
  const spotMat = useMemo(
    () => new MeshBasicMaterial({ map: makeSpotTexture(), transparent: true, blending: AdditiveBlending, depthWrite: false }),
    [],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={floorMat}>
        <planeGeometry args={[width, depth]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} material={spotMat}>
        <circleGeometry args={[2.4, 48]} />
      </mesh>
      <mesh position={[0, 2, -depth / 2]} material={wallMat} receiveShadow>
        <planeGeometry args={[width, 4]} />
      </mesh>
      <mesh position={[-width / 2, 2, 0]} rotation={[0, Math.PI / 2, 0]} material={wallMat} receiveShadow>
        <planeGeometry args={[depth, 4]} />
      </mesh>
      <mesh position={[width / 2, 2, 0]} rotation={[0, -Math.PI / 2, 0]} material={wallMat} receiveShadow>
        <planeGeometry args={[depth, 4]} />
      </mesh>
    </group>
  );
}

export { makeFloorTexture, makeWallTexture };
