/**
 * Constantes de colores corporativos
 * Equivalente a las constantes RGB en VBA
 */

/**
 * Paleta de colores corporativos FMV
 * Equivalente a las constantes C_VINO_R, C_AZUL_R, etc. en VBA
 */
export const COLORS = {
  /** Color vino (RGB: 128, 40, 56) - Usado para títulos */
  VINO: { r: 128, g: 40, b: 56 },
  
  /** Color azul (RGB: 16, 72, 97) - Usado para subtítulos de unidad */
  AZUL: { r: 16, g: 72, b: 97 },
  
  /** Color dorado (RGB: 208, 176, 112) - Usado para totales */
  DORADO: { r: 208, g: 176, b: 112 },
  
  /** Color gris (RGB: 242, 242, 242) - Usado para encabezados */
  GRIS: { r: 242, g: 242, b: 242 },
  
  /** Color blanco */
  BLANCO: { r: 255, g: 255, b: 255 },
  
  /** Color negro */
  NEGRO: { r: 0, g: 0, b: 0 },
  
  /** Color gris claro para bordes internos (RGB: 200, 200, 200) */
  GRIS_BORDE: { r: 200, g: 200, b: 200 }
} as const;

/**
 * Colores en formato ARGB para ExcelJS
 * Formato requerido por ExcelJS para aplicar colores
 */
export const COLORS_EXCEL = {
  /** Color vino en formato ARGB */
  VINO: { argb: 'FF802838' }, // RGB(128, 40, 56)
  
  /** Color azul en formato ARGB */
  AZUL: { argb: 'FF104861' }, // RGB(16, 72, 97)
  
  /** Color dorado en formato ARGB */
  DORADO: { argb: 'FFD0B070' }, // RGB(208, 176, 112)
  
  /** Color gris en formato ARGB */
  GRIS: { argb: 'FFF2F2F2' }, // RGB(242, 242, 242)
  
  /** Color blanco en formato ARGB */
  BLANCO: { argb: 'FFFFFFFF' }, // RGB(255, 255, 255)
  
  /** Color negro en formato ARGB */
  NEGRO: { argb: 'FF000000' }, // RGB(0, 0, 0)
  
  /** Color gris claro para bordes en formato ARGB */
  GRIS_BORDE: { argb: 'FFC8C8C8' } // RGB(200, 200, 200)
} as const;

/**
 * Colores en formato RGB string para CSS
 */
export const COLORS_CSS = {
  /** Color vino en formato RGB string */
  VINO: `rgb(${COLORS.VINO.r}, ${COLORS.VINO.g}, ${COLORS.VINO.b})`,
  
  /** Color azul en formato RGB string */
  AZUL: `rgb(${COLORS.AZUL.r}, ${COLORS.AZUL.g}, ${COLORS.AZUL.b})`,
  
  /** Color dorado en formato RGB string */
  DORADO: `rgb(${COLORS.DORADO.r}, ${COLORS.DORADO.g}, ${COLORS.DORADO.b})`,
  
  /** Color gris en formato RGB string */
  GRIS: `rgb(${COLORS.GRIS.r}, ${COLORS.GRIS.g}, ${COLORS.GRIS.b})`,
  
  /** Color blanco en formato RGB string */
  BLANCO: `rgb(${COLORS.BLANCO.r}, ${COLORS.BLANCO.g}, ${COLORS.BLANCO.b})`,
  
  /** Color negro en formato RGB string */
  NEGRO: `rgb(${COLORS.NEGRO.r}, ${COLORS.NEGRO.g}, ${COLORS.NEGRO.b})`,
  
  /** Color gris claro para bordes en formato RGB string */
  GRIS_BORDE: `rgb(${COLORS.GRIS_BORDE.r}, ${COLORS.GRIS_BORDE.g}, ${COLORS.GRIS_BORDE.b})`
} as const;

