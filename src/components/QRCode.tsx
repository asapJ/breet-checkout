import { useMemo } from 'react'
import { cn, hashString, mulberry32 } from '../lib/format'

type LogoKind =
  | 'breet'
  | 'binance'
  | 'busha'
  | 'kucoin'
  | 'coinbase'
  | 'usdt'
  | 'usdc'
  | 'btc'
  | 'eth'
  | 'sol'

interface QRCodeProps {
  value: string
  logo?: LogoKind
  size?: number
  className?: string
  label?: string
}

const LOGOS: Record<LogoKind, { bg: string; fg: string; glyph: string }> = {
  breet: { bg: '#2F6BFF', fg: '#FFFFFF', glyph: 'b' },
  binance: { bg: '#F0B90B', fg: '#201A02', glyph: 'B' },
  busha: { bg: '#5B5BF7', fg: '#FFFFFF', glyph: 'b' },
  kucoin: { bg: '#24AE8F', fg: '#FFFFFF', glyph: 'K' },
  coinbase: { bg: '#0052FF', fg: '#FFFFFF', glyph: 'C' },
  usdt: { bg: '#26A17B', fg: '#FFFFFF', glyph: '₮' },
  usdc: { bg: '#2775CA', fg: '#FFFFFF', glyph: '$' },
  btc: { bg: '#F7931A', fg: '#FFFFFF', glyph: '₿' },
  eth: { bg: '#5A6B8C', fg: '#FFFFFF', glyph: 'Ξ' },
  sol: { bg: '#0F172A', fg: '#9BE7C4', glyph: 'S' },
}

const MODULES = 29
const QUIET = 2

function buildMatrix(value: string) {
  const grid: number[][] = Array.from({ length: MODULES }, () =>
    Array.from({ length: MODULES }, () => 0),
  )
  const reserved: boolean[][] = Array.from({ length: MODULES }, () =>
    Array.from({ length: MODULES }, () => false),
  )

  const reserve = (x: number, y: number, w: number, h: number) => {
    for (let dy = 0; dy < h; dy += 1) {
      for (let dx = 0; dx < w; dx += 1) {
        if (y + dy < MODULES && x + dx < MODULES) reserved[y + dy][x + dx] = true
      }
    }
  }

  const drawFinder = (x: number, y: number) => {
    for (let dy = 0; dy < 7; dy += 1) {
      for (let dx = 0; dx < 7; dx += 1) {
        const edge = dx === 0 || dx === 6 || dy === 0 || dy === 6
        const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4
        grid[y + dy][x + dx] = edge || core ? 1 : 0
      }
    }
    reserve(x, y, 8, 8)
  }

  drawFinder(0, 0)
  drawFinder(MODULES - 7, 0)
  drawFinder(0, MODULES - 7)

  for (let i = 8; i < MODULES - 8; i += 1) {
    const on = i % 2 === 0 ? 1 : 0
    grid[6][i] = on
    grid[i][6] = on
    reserved[6][i] = true
    reserved[i][6] = true
  }

  const align = MODULES - 9
  for (let dy = 0; dy < 5; dy += 1) {
    for (let dx = 0; dx < 5; dx += 1) {
      const edge = dx === 0 || dx === 4 || dy === 0 || dy === 4
      const core = dx === 2 && dy === 2
      grid[align + dy][align + dx] = edge || core ? 1 : 0
      reserved[align + dy][align + dx] = true
    }
  }

  const random = mulberry32(hashString(value || 'breet-checkout'))
  for (let y = 0; y < MODULES; y += 1) {
    for (let x = 0; x < MODULES; x += 1) {
      if (reserved[y][x]) continue
      grid[y][x] = random() > 0.51 ? 1 : 0
    }
  }

  grid[MODULES - 8][8] = 1

  const center = Math.floor(MODULES / 2)
  for (let y = center - 4; y <= center + 4; y += 1) {
    for (let x = center - 4; x <= center + 4; x += 1) {
      grid[y][x] = 0
    }
  }

  return grid
}

export function QRCode({ value, logo = 'breet', size = 168, className, label }: QRCodeProps) {
  const grid = useMemo(() => buildMatrix(value), [value])
  const brand = LOGOS[logo]
  const total = MODULES + QUIET * 2
  const unit = size / total
  const badge = unit * 9
  const center = size / 2

  return (
    <div
      className={cn(
        'relative shrink-0 rounded-[12px] border border-line bg-white p-2',
        className,
      )}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={label ?? 'Payment QR code'}
        shapeRendering="crispEdges"
        className="block"
      >
        <rect width={size} height={size} fill="#FFFFFF" />
        <g fill="#0A0A0A">
          {grid.map((row, y) =>
            row.map((cell, x) =>
              cell ? (
                <rect
                  key={`${x}-${y}`}
                  x={(x + QUIET) * unit}
                  y={(y + QUIET) * unit}
                  width={unit}
                  height={unit}
                />
              ) : null,
            ),
          )}
        </g>
        <g>
          <rect
            x={center - badge / 2 - 2}
            y={center - badge / 2 - 2}
            width={badge + 4}
            height={badge + 4}
            rx={7}
            fill="#FFFFFF"
          />
          <rect
            x={center - badge / 2}
            y={center - badge / 2}
            width={badge}
            height={badge}
            rx={6}
            fill={brand.bg}
          />
          <text
            x={center}
            y={center + badge * 0.035}
            textAnchor="middle"
            dominantBaseline="central"
            fill={brand.fg}
            fontFamily="'Plus Jakarta Sans Variable', system-ui, sans-serif"
            fontWeight={800}
            fontSize={badge * 0.56}
          >
            {brand.glyph}
          </text>
        </g>
      </svg>
    </div>
  )
}
