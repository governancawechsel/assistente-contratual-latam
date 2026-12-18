import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ArrowLeft, KeyRound, MailCheck } from 'lucide-react'
import { z } from 'zod'
import { toast } from 'sonner'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { AuthShell } from '@/components/auth/AuthShell'
import { AuthSubmitButton } from '@/components/auth/AuthButtons'
import { useAuth } from '@/hooks/use-auth'

const schema = z
  .object({
    password: z
      .string()
      .min(8, 'A senha precisa de ao menos 8 caracteres')
      .regex(/[A-Za-z]/, 'Inclua ao menos uma letra')
      .regex(/\d/, 'Inclua ao menos um número'),
    confirmPassword: z.string().min(1, 'Confirme a nova senha'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  })

type Values = z.infer<typeof schema>

const inputClass =
  'bg-[#000E29]/60 border-white/10 text-white placeholder:text-white/25 focus-visible:ring-[#14CDD7] aria-[invalid=true]:border-[#FF7A85]'

/**
 * Destino do link enviado pelo e-mail de redefinição ({RESET_URL}).
 * O token chega em ?token=… e é trocado pela nova senha no servidor.
 */
export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const { confirmPasswordReset } = useAuth()
  const navigate = useNavigate()
  const [done, setDone] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { password: '', confirmPassword: '' },
  })
  const { isSubmitting } = form.formState

  async function onSubmit(values: Values) {
    setServerError(null)
    const error = await confirmPasswordReset(token, values.password)
    if (error) {
      setServerError(error.message)
      toast.error(error.message)
      return
    }
    setDone(true)
    toast.success('Senha alterada. Entre com a nova senha.')
    setTimeout(() => navigate('/login', { replace: true }), 1600)
  }

  return (
    <AuthShell>
      <div className="rounded-3xl p-6 md:p-8 space-y-6 border border-[#14CDD7]/12 bg-[#073A79]/15 backdrop-blur-xl shadow-2xl shadow-black/30">
        {!token ? (
          <div className="space-y-4 text-center py-4">
            <div className="mx-auto w-14 h-14 rounded-full bg-[#FF7A85]/10 border border-[#FF7A85]/30 flex items-center justify-center">
              <MailCheck className="w-7 h-7 text-[#FF7A85]" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
              Link incompleto
            </h1>
            <p className="text-sm text-white/50">
              Este endereço precisa do link que enviamos por e-mail. Peça um novo na tela de
              recuperação.
            </p>
            <Link
              to="/recuperar-senha"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#14CDD7] hover:underline underline-offset-4"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Pedir novo link
            </Link>
          </div>
        ) : done ? (
          <div className="space-y-4 text-center py-4">
            <div className="mx-auto w-14 h-14 rounded-full bg-[#14CDD7]/10 border border-[#14CDD7]/30 flex items-center justify-center">
              <KeyRound className="w-7 h-7 text-[#14CDD7]" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
              Senha alterada
            </h1>
            <p className="text-sm text-white/50">Abrindo a tela de acesso…</p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#14CDD7] hover:underline underline-offset-4"
            >
              Entrar agora
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
                Criar nova senha
              </h1>
              <p className="text-sm text-white/50">
                Escolha uma senha nova para a sua conta. O link vale por pouco tempo.
              </p>
            </div>

            <Form {...form}>
              <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/75">Nova senha</FormLabel>
                      <FormDescription className="text-white/35">
                        Mínimo de 8 caracteres, com letras e números.
                      </FormDescription>
                      <FormControl>
                        <Input
                          type="password"
                          autoComplete="new-password"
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
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/75">Confirmar nova senha</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          autoComplete="new-password"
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
                  <p
                    role="alert"
                    className="text-sm text-[#FFC9CE] bg-[#FF7A85]/10 border border-[#FF7A85]/25 rounded-lg px-3 py-2"
                  >
                    {serverError}
                  </p>
                )}

                <AuthSubmitButton
                  loading={isSubmitting}
                  label="Salvar nova senha"
                  loadingLabel="Salvando…"
                  icon={<KeyRound className="w-4 h-4" aria-hidden="true" />}
                />
              </form>
            </Form>

            <p className="text-center text-sm text-white/50">
              <Link
                to="/login"
                className="font-medium text-[#14CDD7] hover:text-[#5CE0E8] hover:underline underline-offset-4"
              >
                Voltar para o login
              </Link>
            </p>
          </>
        )}
      </div>
    </AuthShell>
  )
}
