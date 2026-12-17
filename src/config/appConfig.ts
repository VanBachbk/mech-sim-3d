export type QualityLevel = 'low' | 'medium' | 'high';

export interface SpawnConfig {
  /** Floor-level spawn position [x, y, z] in Three.js Y-up meters */
  position: [number, number, number];
  /** Initial yaw in radians (0 = looking toward -Z into the lab) */
  yaw: number;
  /** Initial pitch in radians */
  pitch: number;
}

export interface PlayerConfig {
  walkSpeed: number; // m/s
  sprintSpeed: number; // m/s
  acceleration: number; // m/s^2
  deceleration: number; // m/s^2
  capsuleRadius: number; // m
  capsuleHeight: number; // m
  defaultEyeHeight: number; // m
  maxPitchRad: number; // ±80 deg
  defaultMouseSensitivity: number; // rad per pixel
}

export interface QualityPreset {
  label: string;
  dpr: [number, number];
  shadows: boolean;
  antialias: boolean;
  envIntensity: number;
}

export const APP_CONFIG = {
  appName: 'MECH SIM 3D',
  subtitle: 'Explore the Mechatronics Laboratory',
  tagline: 'Khám phá không gian nghiên cứu, thiết kế, mô phỏng và các dự án cơ điện tử.',
  modelUrl: '/models/lab.glb?v=3',
  dracoDecoderPath: '/draco/',
  /** Entrance spawn: inside south entrance door, facing -Z (deeper into lab) */
  spawn: {
    position: [7.2, 0.0, -0.95],
    yaw: 0,
    pitch: 0,
  } as SpawnConfig,
  player: {
    walkSpeed: 1.4,
    sprintSpeed: 2.8,
    acceleration: 12.0,
    deceleration: 14.0,
    capsuleRadius: 0.3,
    capsuleHeight: 1.7,
    defaultEyeHeight: 1.6,
    maxPitchRad: (80 * Math.PI) / 180,
    defaultMouseSensitivity: 0.002,
  } as PlayerConfig,
  qualityPresets: {
    low: {
      label: 'Thấp',
      dpr: [0.75, 1.0],
      shadows: false,
      antialias: false,
      envIntensity: 0.35,
    },
    medium: {
      label: 'Trung bình',
      dpr: [1.0, 1.5],
      shadows: false,
      antialias: true,
      envIntensity: 0.5,
    },
    high: {
      label: 'Cao',
      dpr: [1.0, 2.0],
      shadows: true,
      antialias: true,
      envIntensity: 0.65,
    },
  } as Record<QualityLevel, QualityPreset>,
  storageKey: 'mech_sim_3d_settings_v1',
  helpAutoHideMs: 6500,
} as const;
