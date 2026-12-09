export const COOKIE_CUTTERS = ['star', 'flower', 'paw', 'moon'] as const
export type CookieCutter = typeof COOKIE_CUTTERS[number]

export const BAKING_TOOLS = [...COOKIE_CUTTERS, 'muffin-stamp'] as const
export type BakingTool = typeof BAKING_TOOLS[number]

export const BAKING_TOOL_LABELS: Record<BakingTool, string> = {
  star: 'Star cookie cutter',
  flower: 'Flower cookie cutter',
  paw: 'Paw-print cookie cutter',
  moon: 'Moon cookie cutter',
  'muffin-stamp': 'Sunshine muffin stamp',
}

export const isCookieCutter = (value: unknown): value is CookieCutter => COOKIE_CUTTERS.some(cutter => cutter === value)
export const isBakingTool = (value: unknown): value is BakingTool => BAKING_TOOLS.some(tool => tool === value)
