/**
 * La tarjeta de Clerk es blanca también en tema oscuro. El tema oscuro redefine --color-white,
 * --color-tinta y color-scheme en toda la página; aquí se devuelven los valores claros solo
 * dentro de Clerk para que sus textos no queden oscuros sobre oscuro (contraste 1,3:1 medido).
 */
const TARJETA_CLARA = {
  width: '100%',
  colorScheme: 'light',
  '--color-white': '#ffffff',
  '--color-tinta': '#13233f',
  '--color-gris': '#4a5568',
  '--color-niebla': '#edf1ee',
  '--color-borde': '#d8dfda',
  '--color-borde-control': '#76828f',
} as const

/** Clerk con la identidad de Rinde (DESIGN.md): tinta, verde rinde, rojo oferta, Archivo, radios de 12 px. */
export const aparienciaRinde = {
  variables: {
    colorPrimary: '#13233f',
    colorDanger: '#c21f2f',
    colorSuccess: '#0a7a3d',
    colorWarning: '#8a5a00',
    // Textos explícitos: la tarjeta es blanca también en tema oscuro y no debe heredar su color.
    colorPrimaryForeground: '#ffffff',
    colorForeground: '#13233f',
    colorMutedForeground: '#4a5568',
    colorNeutral: '#13233f',
    colorBackground: '#ffffff',
    colorInput: '#ffffff',
    colorInputForeground: '#13233f',
    // Bordes de campos con 3,92:1 sobre blanco (token borde-control).
    colorBorder: '#76828f',
    colorRing: '#13233f',
    fontFamily: '"Archivo Variable", system-ui, sans-serif',
    borderRadius: '0.75rem',
    // En rem para que la tarjeta crezca con «Texto grande» (las clases text-* las anula Clerk).
    fontSize: '1rem',
  },
  elements: {
    rootBox: TARJETA_CLARA,
    cardBox: 'w-full max-w-none shadow-none border border-borde rounded-2xl',
    headerTitle: 'titular text-2xl',
    formButtonPrimary: 'min-h-12 text-base font-bold normal-case',
    formFieldInput: 'min-h-12 text-base',
    socialButtonsBlockButton: 'min-h-12',
    socialButtonsBlockButtonText: 'font-semibold',
    footer: 'bg-niebla',
  },
  captcha: { language: 'es-ES' },
} as const
