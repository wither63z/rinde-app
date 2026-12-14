/** Clerk con la identidad de Rinde (DESIGN.md): tinta, verde rinde, rojo oferta, Archivo, radios de 12 px. */
export const aparienciaRinde = {
  variables: {
    colorPrimary: '#13233f',
    colorDanger: '#c21f2f',
    colorSuccess: '#0a7a3d',
    colorWarning: '#8a5a00',
    colorForeground: '#13233f',
    colorMutedForeground: '#4a5568',
    colorBackground: '#ffffff',
    colorInput: '#ffffff',
    // Bordes de campos con 3,92:1 sobre blanco (token borde-control).
    colorBorder: '#76828f',
    colorRing: '#13233f',
    fontFamily: '"Archivo Variable", system-ui, sans-serif',
    borderRadius: '0.75rem',
  },
  elements: {
    rootBox: 'w-full',
    cardBox: 'w-full max-w-none shadow-none border border-borde rounded-2xl',
    headerTitle: 'titular text-2xl',
    formButtonPrimary: 'min-h-12 text-base font-bold normal-case',
    formFieldInput: 'min-h-12 text-base',
    socialButtonsBlockButton: 'min-h-12',
    footer: 'bg-niebla',
  },
  captcha: { language: 'es-ES' },
} as const
