import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'

/** Botão principal das telas de auth: gradiente turquesa → coral sobre índigo. */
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
      className="w-full h-11 rounded-xl font-semibold text-white text-sm
        bg-gradient-to-r from-[#1B0088] via-[#14CFD9]/80 to-[#F64C60]/80
        shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/30
        hover:brightness-110 transition-all duration-200
        disabled:opacity-60 disabled:cursor-wait
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14CFD9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060b14]"
    >
      <span className="inline-flex items-center justify-center gap-2">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : icon}
        {loading ? loadingLabel : label}
      </span>
    </button>
  )
}

/** Link para alternar entre login e cadastro, com destaque turquesa. */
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
        className="font-medium text-[#14CFD9] hover:text-[#14CFD9]/80 transition-colors underline-offset-4 hover:underline"
      >
        {linkText}
      </Link>
    </p>
  )
}
