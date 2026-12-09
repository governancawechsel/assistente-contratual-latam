/**
 * Marca Wechsel — símbolo em SVG inline (escalável, nítido em qualquer tamanho).
 * Dois quadrados de contorno sobrepostos com o gradiente da marca:
 * ciano (#14CDD7) → limão (#CCF224).
 */
import { useId } from 'react'
import { cn } from '@/lib/utils'

export function WechselMark({
  className,
  strokeWidth = 20,
}: {
  className?: string
  strokeWidth?: number
}) {
  const gid = useId().replace(/:/g, '')

  return (
    <svg
      viewBox="0 0 200 200"
      role="img"
      aria-label="Wechsel"
      className={cn('shrink-0', className)}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="200" x2="200" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#14CDD7" />
          <stop offset="0.55" stopColor="#59DB8C" />
          <stop offset="1" stopColor="#CCF224" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${gid})`} strokeWidth={strokeWidth}>
        <rect x="10" y="55" width="135" height="135" rx="2" />
        <rect x="55" y="10" width="135" height="135" rx="2" />
      </g>
    </svg>
  )
}

/** Lockup horizontal: símbolo + WECHSEL (+ assinatura opcional). */
export function WechselLogo({
  className,
  size = 'md',
  showTagline = false,
  tone = 'light',
}: {
  className?: string
  size?: 'sm' | 'md' | 'lg'
  showTagline?: boolean
  tone?: 'light' | 'dark'
}) {
  const scale = {
    sm: { mark: 'h-6 w-6', word: 'text-[15px] tracking-[0.2em]', tag: 'text-[7px]' },
    md: { mark: 'h-8 w-8', word: 'text-[20px] tracking-[0.2em]', tag: 'text-[8px]' },
    lg: { mark: 'h-12 w-12', word: 'text-[30px] tracking-[0.18em]', tag: 'text-[10px]' },
  }[size]

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <WechselMark className={scale.mark} strokeWidth={size === 'lg' ? 14 : 18} />
      <span className="flex flex-col">
        <span
          className={cn(
            'font-display font-semibold uppercase leading-none',
            tone === 'light' ? 'text-white' : 'text-[#001336]',
            scale.word,
          )}
        >
          Wechsel
        </span>
        {showTagline && (
          <span
            className={cn(
              'mt-1 font-medium uppercase leading-none tracking-[0.24em] text-[#14CDD7]',
              scale.tag,
            )}
          >
            soluções integradas
          </span>
        )}
      </span>
    </span>
  )
}
