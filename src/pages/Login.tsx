import { useState } from 'react'
import { Link } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { LogIn } from 'lucide-react'
import { z } from 'zod'
import { toast } from 'sonner'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { AuthShell } from '@/components/auth/AuthShell'
import { AuthSubmitButton, AuthSwitchLink } from '@/components/auth/AuthButtons'
import { LiminhaNoCartao } from '@/components/auth/LiminhaNoCartao'
import { useAuth } from '@/hooks/use-auth'
import pb from '@/lib/pocketbase/client'

const schema = z.object({
  email: z.string().email('Informe um e-mail no formato nome@exemplo.com'),
  password: z.string().min(1, 'Informe sua senha'),
})

type Values = z.infer<typeof schema>

const inputClass =
  'bg-[#000E29]/60 border-white/10 text-white placeholder:text-white/25 focus-visible:ring-[#14CDD7] aria-[invalid=true]:border-[#FF7A85]'

export default function Login() {
  const { signIn, requestPasswordReset } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)
  // Conta antiga (criada pela ponte, com senha aleatória): oferece ativação.
  const [precisaAtivar, setPrecisaAtivar] = useState<string | null>(null)
  const [enviandoAtivacao, setEnviandoAtivacao] = useState(false)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  })
  const { isSubmitting } = form.formState

  /**
   * A conta existe mas a pessoa não tem senha (veio da ponte antiga).
   * Não dá para perguntar ao servidor sem autenticar — o PocketBase não expõe
   * e-mail cadastrado — então a oferta aparece junto da mensagem de erro e o
   * clique dispara o e-mail de redefinição, que é o caminho legítimo.
   */
  async function onSubmit(values: Values) {
    setServerError(null)
    setPrecisaAtivar(null)
    const error = await signIn(values.email, values.password)
    if (error) {
      setServerError(error.message)
      setPrecisaAtivar(values.email.trim().toLowerCase())
      toast.error(error.message)
    }
  }

  async function handleAtivar() {
    if (!precisaAtivar || enviandoAtivacao) return
    setEnviandoAtivacao(true)
    const erro = await requestPasswordReset(precisaAtivar)
    setEnviandoAtivacao(false)
    if (erro) {
      toast.error(erro.message)
      return
    }
    toast.success('Enviamos um link para você criar sua senha. Confira o e-mail.')
  }

  return (
    <AuthShell>
      <div className="rounded-3xl p-6 md:p-8 border border-[#14CDD7]/12 bg-[#073A79]/15 backdrop-blur-xl shadow-2xl shadow-black/30">
        {/*
          O Liminha fica DENTRO do cartão, no topo, centralizado. Pedido de
          30/12: sem fundo atrás dele, dentro da delimitação dos campos, e sem a
          frase que antes o acompanhava. Ele entra com `liminha-wave` (o aceno
          definido em main.css) e é o único enfeite do cabeçalho do cartão.
        */}
        <LiminhaNoCartao className="liminha-enter mb-3 flex justify-center" />

        <div className="space-y-1.5 text-center">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
            Acesso ao assistente
          </h1>
          <p className="text-sm text-white/50">Entre com sua conta Wechsel para continuar.</p>
        </div>

        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/75">E-mail corporativo</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      autoComplete="username"
                      spellCheck={false}
                      placeholder="voce@wechsel.com.br"
                      className={inputClass}
                      required
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel className="text-white/75">Senha</FormLabel>
                    <Link
                      to="/recuperar-senha"
                      className="text-xs text-[#14CDD7] hover:text-[#5CE0E8] hover:underline underline-offset-4"
                    >
                      Esqueci minha senha
                    </Link>
                  </div>
                  <FormControl>
                    <Input
                      type="password"
                      autoComplete="current-password"
                      className={inputClass}
                      required
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {serverError && (
              <div
                role="alert"
                className="text-sm text-[#FFC9CE] bg-[#FF7A85]/10 border border-[#FF7A85]/25 rounded-lg px-3 py-2 space-y-2"
              >
                <p>{serverError}</p>
                {precisaAtivar && (
                  <button
                    type="button"
                    onClick={handleAtivar}
                    disabled={enviandoAtivacao}
                    className="text-[#7FE7EE] underline underline-offset-4 hover:text-white disabled:opacity-60"
                  >
                    {enviandoAtivacao ? 'Enviando…' : 'Já usava o sistema antes? Criar minha senha'}
                  </button>
                )}
              </div>
            )}

            <AuthSubmitButton
              loading={isSubmitting}
              label="Entrar"
              loadingLabel="Entrando…"
              icon={<LogIn className="w-4 h-4" aria-hidden="true" />}
            />
          </form>
        </Form>

        <div className="mt-6">
          <AuthSwitchLink text="Não tem uma conta?" linkText="Criar conta" to="/cadastro" />
        </div>
      </div>
    </AuthShell>
  )
}
