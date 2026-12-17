import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { APP_CONFIG } from '../config/appConfig';
import { useAppStore } from '../store/useAppStore';

/**
 * Balanced academic laboratory lighting + procedural RoomEnvironment IBL.
 * RoomEnvironment provides realistic reflections for metallic surfaces
 * (aluminum cabinets, De stand, CKAS stainless frame, NAO joints) without external HDRI downloads.
 */
export function Lighting() {
  const { gl, scene } = useThree();
  const quality = useAppStore((s) => s.settings.quality);
  const preset = APP_CONFIG.qualityPresets[quality];

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      envRT.dispose();
    };
  }, [gl, scene]);

  useEffect(() => {
    scene.environmentIntensity = preset.envIntensity;
  }, [scene, preset.envIntensity]);

  return (
    <>
      <color attach="background" args={['#11161d']} />
      <hemisphereLight args={['#f4f7fb', '#475569', 1.2]} />
      <ambientLight intensity={0.35} />

      <directionalLight
        position={[6, 6.5, -5]}
        intensity={1.1}
        color="#fffcf7"
        castShadow={preset.shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
      />

      <directionalLight position={[-3, 3.5, -8]} intensity={0.55} color="#dbeafe" />
      <directionalLight position={[14, 3.0, -2]} intensity={0.45} color="#f1f5f9" />
    </>
  );
}
