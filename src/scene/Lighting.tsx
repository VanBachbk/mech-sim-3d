import { APP_CONFIG } from '../config/appConfig';
import { useAppStore } from '../store/useAppStore';

/**
 * Balanced academic laboratory lighting.
 * Keeps original model materials/colors intact without harsh shadows or over-saturation.
 */
export function Lighting() {
  const quality = useAppStore((s) => s.settings.quality);
  const preset = APP_CONFIG.qualityPresets[quality];

  return (
    <>
      <color attach="background" args={['#11161d']} />
      {/* Soft ambient + hemisphere fill simulating bright ceiling LED panels */}
      <hemisphereLight args={['#f4f7fb', '#3b424c', 1.15]} />
      <ambientLight intensity={0.35} />

      {/* Main overhead key light */}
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

      {/* Secondary fill from north/west windows */}
      <directionalLight position={[-3, 3.5, -8]} intensity={0.55} color="#dbeafe" />
      <directionalLight position={[14, 3.0, -2]} intensity={0.4} color="#f1f5f9" />
    </>
  );
}
