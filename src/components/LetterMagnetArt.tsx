const COLORS = [
  ['#e99c95', '#9f554d'], ['#eac275', '#866637'], ['#99bc85', '#527043'],
  ['#a2c7db', '#527790'], ['#c6add4', '#785c8f'], ['#eaafcb', '#915a75'],
] as const

export function LetterMagnetArt({ letter, color }: { letter: string; color: number }) {
  const [fill, edge] = COLORS[color % COLORS.length]
  return <text x="0" y="9.5" textAnchor="middle" fontFamily="Trebuchet MS, sans-serif" fontWeight="900" fontSize="26"
    fill={fill} stroke={edge} strokeWidth="1.45" strokeLinejoin="round" paintOrder="stroke fill">{letter}</text>
}
