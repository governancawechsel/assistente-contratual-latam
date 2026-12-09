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
import { useAuth } from '@/hooks/use-auth'

const schema = z.object({
  email: z.string().email('Informe um e-mail no formato nome@exemplo.com'),
  password: z.string().min(1, 'Informe sua senha'),
})

type Values = z.infer<typeof schema>

export default function Login() {
  const { signIn } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' },
  })
  const { isSubmitting } = form.formState

  async function onSubmit(values: Values) {
    setServerError(null)
    const error = await signIn(values.email, values.password)
    if (error) {
      setServerError(error.message)
      toast.error(error.message)
    }
  }

  return (
    <AuthShell>
      <div className="glass-card rounded-3xl p-6 md:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-white">Bem-vindo de volta</h1>
          <p className="text-sm text-white/50">Entre para acessar o agente de IA.</p>
        </div>

        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/80">E-mail</FormLabel>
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

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel className="text-white/80">Senha</FormLabel>
                    <Link
                      to="/recuperar-senha"
                      className="text-xs text-[#14CFD9] hover:underline underline-offset-4"
                    >
                      Esqueci minha senha
                    </Link>
                  </div>
                  <FormControl>
                    <Input
                      type="password"
                      autoComplete="current-password"
                      className="bg-black/30 border-white/10 text-white focus-visible:ring-[#14CFD9] aria-[invalid=true]:border-[#F64C60]"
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
                className="text-sm text-[#F64C60] bg-[#F64C60]/10 border border-[#F64C60]/20 rounded-lg px-3 py-2"
              >
                {serverError}
              </p>
            )}

            <AuthSubmitButton
              loading={isSubmitting}
              label="Entrar"
              loadingLabel="Entrando…"
              icon={<LogIn className="w-4 h-4" aria-hidden="true" />}
            />
          </form>
        </Form>

        <AuthSwitchLink text="Não tem uma conta?" linkText="Criar conta" to="/cadastro" />
      </div>
    </AuthShell>
  )
}
