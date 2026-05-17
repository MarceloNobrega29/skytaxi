// Tema visual centralizado para todo o app SkyTaxi
// Inspirado em paleta de aviação: azul escuro profissional + acentos

export const colors = {
  // Primárias
  primary: '#0EA5E9',        // Sky blue
  primaryDark: '#0284C7',
  primaryLight: '#7DD3FC',

  // Backgrounds
  background: '#0F172A',     // Navy escuro (header/tabs)
  surface: '#FFFFFF',
  surfaceAlt: '#F8FAFC',
  surfaceMuted: '#F1F5F9',

  // Texto
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  textOnPrimary: '#FFFFFF',

  // Bordas
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  // Estados
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  danger: '#EF4444',
  dangerLight: '#FEE2E2',
  info: '#3B82F6',
  infoLight: '#DBEAFE',

  // Badges de status (alocação)
  statusAgendado: '#F59E0B',
  statusConcluido: '#10B981',
  statusCancelado: '#EF4444',

  // Tipos de funcionário
  piloto: '#0EA5E9',
  administrativo: '#8B5CF6',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const typography = {
  h1: { fontSize: 24, fontWeight: '700' },
  h2: { fontSize: 20, fontWeight: '600' },
  h3: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 14, fontWeight: '400' },
  caption: { fontSize: 12, fontWeight: '400' },
  label: { fontSize: 13, fontWeight: '500' },
};
