export interface AppConfig {
  pageTitle: string;
  pageDescription: string;
  companyName: string;

  supportsChatInput: boolean;
  supportsVideoInput: boolean;
  supportsScreenShare: boolean;
  isPreConnectBufferEnabled: boolean;

  logo: string;
  startButtonText: string;
  accent?: string;
  logoDark?: string;
  accentDark?: string;

  audioVisualizerType?: 'bar' | 'wave' | 'grid' | 'radial' | 'aura';
  audioVisualizerColor?: `#${string}`;
  audioVisualizerColorDark?: `#${string}`;
  audioVisualizerColorShift?: number;
  audioVisualizerBarCount?: number;
  audioVisualizerGridRowCount?: number;
  audioVisualizerGridColumnCount?: number;
  audioVisualizerRadialBarCount?: number;
  audioVisualizerRadialRadius?: number;
  audioVisualizerWaveLineWidth?: number;

  // agent dispatch configuration
  agentName?: string;

  // LiveKit Cloud Sandbox configuration
  sandboxId?: string;
}

export const APP_CONFIG_DEFAULTS: AppConfig = {
  companyName: 'Ayush Raj',
  pageTitle: 'Suraksha AI — AI Disaster Response Assistant for India',
  pageDescription:
    'An AI-powered multilingual disaster response assistant helping people during floods, earthquakes, cyclones, heatwaves, landslides and other emergencies in India.',

  supportsChatInput: true,
  supportsVideoInput: false,
  supportsScreenShare: false,
  isPreConnectBufferEnabled: true,

  logo: '/shield-icon.svg',
  accent: '#2563EB',
  logoDark: '/shield-icon.svg',
  accentDark: '#3B82F6',
  startButtonText: 'Start Suraksha AI',

  // Audio visualizer — bar style with Suraksha blue
  audioVisualizerType: 'bar',
  audioVisualizerColor: '#2563EB',
  audioVisualizerColorDark: '#3B82F6',
  audioVisualizerColorShift: 0.3,
  audioVisualizerBarCount: 5,

  // agent dispatch configuration
  agentName: process.env.AGENT_NAME ?? undefined,

  // LiveKit Cloud Sandbox configuration
  sandboxId: undefined,
};

