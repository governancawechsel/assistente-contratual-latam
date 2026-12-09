import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { UserPlus } from 'lucide-react'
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
import { AuthSubmitButton, AuthSwitchLink } from '@/components/auth/AuthButtons'
import { useAuth } from '@/hooks/use-auth'

const schema = z
  .object({
    name: z.string().min(2, 'Informe seu nome completo'),
    email: z.string().email('Informe um e-mail no formato nome@exemplo.com'),
    password: z
      .string()
      .min(8, 'A senha precisa de ao menos 8 caracteres')
      .regex(/[A-Za-z]/, 'Inclua ao menos uma letra')
      .regex(/\d/, 'Inclua ao menos um número'),
    confirmPassword: z.string().min(1, 'Confirme sua senha'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  })

type Values = z.infer<typeof schema>

const inputClass =
  'bg-black/30 border-white/10 text-white placeholder:text-white/30 focus-visible:ring-[#14CFD9] aria-[invalid=true]:border-[#F64C60]'

export default function Signup() {
  const { signUp } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })
  const { isSubmitting } = form.formState

  async function onSubmit(values: Values) {
    setServerError(null)
    const error = await signUp(values.name, values.email, values.password)
    if (error) {
      setServerError(error.message)
      toast.error(error.message)
    }
  }

  return (
    <AuthShell>
      <div className="glass-card rounded-3xl p-6 md:p-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-white">Criar conta</h1>
          <p className="text-sm text-white/50">Comece a usar o agente de IA em segundos.</p>
        </div>

        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/80">Nome completo</FormLabel>
                  <FormControl>
                    <Input
                      autoComplete="name"
                      placeholder="Maria Silva"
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
                  <FormLabel className="text-white/80">Senha</FormLabel>
                  <FormDescription className="text-white/40">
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
                  <FormLabel className="text-white/80">Confirmar senha</FormLabel>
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
                className="text-sm text-[#F64C60] bg-[#F64C60]/10 border border-[#F64C60]/20 rounded-lg px-3 py-2"
              >
                {serverError}
              </p>
            )}

            <AuthSubmitButton
              loading={isSubmitting}
              label="Criar conta"
              loadingLabel="Criando conta…"
              icon={<UserPlus className="w-4 h-4" aria-hidden="true" />}
            />
          </form>
        </Form>

        <AuthSwitchLink text="Já tem uma conta?" linkText="Entrar" to="/login" />
      </div>
    </AuthShell>
  )
}
