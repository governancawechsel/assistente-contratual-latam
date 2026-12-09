/**
 * Marca Wechsel — logo oficial da empresa (lockup branco, fundo transparente).
 * A arte vem de /brand/wechsel-logo.svg (363x81) e /brand/wechsel-symbol.svg,
 * vetoriais que preservam a proporção original, sem distorcer nem recortar.
 */
import { cn } from '@/lib/utils'

/** Lockup oficial: WECHSEL + símbolo + assinatura "soluções integradas". */
export const WECHSEL_LOGO_SRC = '/brand/wechsel-logo.svg'

/** Símbolo isolado — avatar do assistente. */
export const WECHSEL_SYMBOL_SRC = '/brand/wechsel-symbol.svg'

/** Símbolo isolado da marca, sem o nome. */
export function WechselMark({ className }: { className?: string; strokeWidth?: number }) {
  return (
    <img
      src={WECHSEL_SYMBOL_SRC}
      alt="Wechsel"
      draggable={false}
      className={cn('shrink-0 select-none object-contain', className)}
    />
  )
}

/**
 * Logo horizontal da marca. A altura vem de `size`; a largura acompanha a
 * proporção do arquivo (363:81).
 */
export function WechselLogo({
  className,
  size = 'md',
}: {
  className?: string
  size?: 'sm' | 'md' | 'lg'
  showTagline?: boolean
  tone?: 'light' | 'dark'
}) {
  const height = { sm: 'h-6', md: 'h-8', lg: 'h-12' }[size]

  return (
    <img
      src={WECHSEL_LOGO_SRC}
      alt="Wechsel — soluções integradas"
      draggable={false}
      className={cn('w-auto max-w-full select-none object-contain', height, className)}
    />
  )
}
