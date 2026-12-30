import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
import { LiminhaNoCartao } from '@/components/auth/LiminhaNoCartao'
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
  'bg-[#000E29]/60 border-white/10 text-white placeholder:text-white/25 focus-visible:ring-[#14CDD7] aria-[invalid=true]:border-[#FF7A85]'

export default function Signup() {
  const { signUp } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)
  const navigate = useNavigate()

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
    } else {
      toast.success('Conta criada. Enviamos um e-mail de confirmação.')
      navigate('/')
    }
  }

  return (
    <AuthShell>
      <div className="rounded-3xl p-6 md:p-8 border border-[#14CDD7]/12 bg-[#073A79]/15 backdrop-blur-xl shadow-2xl shadow-black/30">
        {/*
          Mesmo tratamento do login: o Liminha DENTRO do cartão, centralizado,
          sem fundo atrás e sem frase. O aceno é a animação `liminha-wave`.
        */}
        <LiminhaNoCartao className="liminha-enter mb-3 flex justify-center" />

        <div className="space-y-1.5 text-center">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
            Criar acesso
          </h1>
          <p className="text-sm text-white/50">Área restrita aos profissionais da Wechsel.</p>
        </div>

        <Form {...form}>
          <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-white/75">Nome completo</FormLabel>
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
                  <FormLabel className="text-white/75">Senha</FormLabel>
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
                  <FormLabel className="text-white/75">Confirmar senha</FormLabel>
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
              label="Criar conta"
              loadingLabel="Criando conta…"
              icon={<UserPlus className="w-4 h-4" aria-hidden="true" />}
            />
          </form>
        </Form>

        <div className="mt-6">
          <AuthSwitchLink text="Já tem uma conta?" linkText="Entrar" to="/login" />
        </div>
      </div>
    </AuthShell>
  )
}
