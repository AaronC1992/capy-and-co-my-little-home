export const RUG_NOTE_Y = 474
export const RUG_NOTES = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698].map(
  (pitch, index) => ({ x: 560 + index * 42, pitch }),
)

export const CURTAIN_SIDES = [[382, 76, 72, 320], [606, 76, 72, 320]] as const
export const CLOSED_CURTAINS = [403, 72, 255, 215] as const

export const MANTEL_FRAME = { x: 1382, y: 178, width: 48, height: 54 }
export const MANTEL_PHOTO = [MANTEL_FRAME.x + 5, MANTEL_FRAME.y + 5, MANTEL_FRAME.width - 10, MANTEL_FRAME.height - 10] as const
