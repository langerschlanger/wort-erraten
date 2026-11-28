import type { CSSProperties } from 'react'

export function teamColor(color = '#f8cf57'): CSSProperties {
  const channels = [1, 3, 5].map(index => {
    const value = Number.parseInt(color.slice(index, index + 2), 16) / 255
    return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4
  })
  const luminance = .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2]
  return { backgroundColor: color, '--team-foreground': luminance > .18 ? '#000000' : '#ffffff' } as CSSProperties
}
