import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

/** Botão principal das telas de auth — gradiente da marca ciano → limão. */
export function AuthSubmitButton({
  loading,
  label,
  loadingLabel,
  icon,
}: {
  loading: boolean
  label: string
  loadingLabel: string
  icon?: React.ReactNode
}) {
  return (
    <button
      type="submit"
      aria-disabled={loading}
      disabled={loading}
      className="w-full h-11 rounded-xl font-semibold text-[#001336] text-sm
        bg-[linear-gradient(100deg,#14CDD7_0%,#59DB8C_55%,#CCF224_100%)]
        shadow-lg shadow-[#14CDD7]/20 hover:shadow-[#14CDD7]/35 hover:brightness-105
        transition-all duration-200
        disabled:opacity-60 disabled:cursor-wait
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14CDD7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#001336]"
    >
      <span className="inline-flex items-center justify-center gap-2">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : icon}
        {loading ? loadingLabel : label}
      </span>
    </button>
  )
}

/** Link para alternar entre login e cadastro. */
export function AuthSwitchLink({
  text,
  linkText,
  to,
}: {
  text: string
  linkText: string
  to: string
}) {
  return (
    <p className="text-center text-sm text-white/50">
      {text}{' '}
      <Link
        to={to}
        className="font-medium text-[#14CDD7] hover:text-[#5CE0E8] transition-colors underline-offset-4 hover:underline"
      >
        {linkText}
      </Link>
    </p>
  )
}
