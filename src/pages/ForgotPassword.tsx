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
import { useAuth } from '@/hooks/use-auth'
import { requestPasswordReset } from '@/lib/auth-service'

const schema = z.object({
  email: z.string().email('Informe um e-mail no formato nome@exemplo.com'),
})

type Values = z.infer<typeof schema>

export default function ForgotPassword() {
  const { user } = useAuth()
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
      <div className="glass-card rounded-3xl p-6 md:p-8 space-y-6">
        {sent ? (
          <div className="space-y-4 text-center py-4">
            <div className="mx-auto w-14 h-14 rounded-full bg-[#14CFD9]/10 border border-[#14CFD9]/30 flex items-center justify-center">
              <MailCheck className="w-7 h-7 text-[#14CFD9]" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Verifique seu e-mail
            </h1>
            <p className="text-sm text-white/50">
              Se uma conta existir para{' '}
              <span className="text-white font-medium">{form.getValues('email')}</span>, você
              receberá um link para redefinir a senha.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#14CFD9] hover:underline underline-offset-4"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Voltar para o login
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-white">Recuperar senha</h1>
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
                      <FormLabel className="text-white/80">E-mail</FormLabel>
                      <FormDescription className="text-white/40">
                        Use o e-mail cadastrado na sua conta.
                      </FormDescription>
                      <FormControl>
                        <Input
                          type="email"
                          autoComplete="username"
                          spellCheck={false}
                          placeholder="voce@empresa.com"
                          className="bg-black/30 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-[#14CFD9] aria-[invalid=true]:border-[#F64C60]"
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
                  className="w-full h-11 rounded-xl font-semibold text-white text-sm bg-gradient-to-r from-[#1B0088] to-[#14CFD9] hover:brightness-110 transition-all disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14CFD9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060b14]"
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    {isSubmitting ? (
                      <span
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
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
                className="font-medium text-[#14CFD9] hover:underline underline-offset-4"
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
