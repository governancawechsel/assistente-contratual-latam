import { useState } from 'react'
import { Link } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { ArrowLeft, MailCheck, Send } from 'lucide-react'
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
import { requestPasswordReset } from '@/lib/auth-service'

const schema = z.object({
  email: z.string().email('Informe um e-mail no formato nome@exemplo.com'),
})

type Values = z.infer<typeof schema>

export default function ForgotPassword() {
  const [sent, setSent] = useState(false)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { email: '' },
  })
  const { isSubmitting } = form.formState

  async function onSubmit(values: Values) {
    const result = await requestPasswordReset({ email: values.email })
    if (result.error) {
      form.setError('email', { message: result.error.message }, { shouldFocus: true })
      return
    }
    setSent(true)
    toast.success('Instruções enviadas! Verifique sua caixa de entrada.')
  }

  return (
    <AuthShell>
      <div className="rounded-3xl p-6 md:p-8 space-y-6 border border-[#14CDD7]/12 bg-[#073A79]/15 backdrop-blur-xl shadow-2xl shadow-black/30">
        {sent ? (
          <div className="space-y-4 text-center py-4">
            <div className="mx-auto w-14 h-14 rounded-full bg-[#14CDD7]/10 border border-[#14CDD7]/30 flex items-center justify-center">
              <MailCheck className="w-7 h-7 text-[#14CDD7]" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
              Verifique seu e-mail
            </h1>
            <p className="text-sm text-white/50">
              Se existir uma conta para{' '}
              <span className="text-white font-medium">{form.getValues('email')}</span>, você
              receberá um link para redefinir a senha.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#14CDD7] hover:underline underline-offset-4"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Voltar para o login
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
                Recuperar senha
              </h1>
              <p className="text-sm text-white/50">
                Informe seu e-mail e enviaremos um link para redefinir a senha.
              </p>
            </div>

            <Form {...form}>
              <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/75">E-mail corporativo</FormLabel>
                      <FormDescription className="text-white/35">
                        Use o e-mail cadastrado na sua conta.
                      </FormDescription>
                      <FormControl>
                        <Input
                          type="email"
                          autoComplete="username"
                          spellCheck={false}
                          placeholder="voce@wechsel.com.br"
                          className="bg-[#000E29]/60 border-white/10 text-white placeholder:text-white/25 focus-visible:ring-[#14CDD7] aria-[invalid=true]:border-[#FF7A85]"
                          required
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  aria-disabled={isSubmitting}
                  className="w-full h-11 rounded-xl font-semibold text-[#001336] text-sm bg-[linear-gradient(100deg,#14CDD7_0%,#59DB8C_55%,#CCF224_100%)] hover:brightness-105 transition-all disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14CDD7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#001336]"
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    {isSubmitting ? (
                      <span
                        className="w-4 h-4 border-2 border-[#001336]/30 border-t-[#001336] rounded-full animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Send className="w-4 h-4" aria-hidden="true" />
                    )}
                    {isSubmitting ? 'Enviando…' : 'Enviar link de recuperação'}
                  </span>
                </button>
              </form>
            </Form>

            <p className="text-center text-sm text-white/50">
              Lembrou a senha?{' '}
              <Link
                to="/login"
                className="font-medium text-[#14CDD7] hover:text-[#5CE0E8] hover:underline underline-offset-4"
              >
                Entrar
              </Link>
            </p>
          </>
        )}
      </div>
    </AuthShell>
  )
}
