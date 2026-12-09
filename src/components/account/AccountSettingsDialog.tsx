import { useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { toast } from 'sonner'
import { Camera, KeyRound, Trash2, User as UserIcon } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useAuth } from '@/hooks/use-auth'
import { getUserInitials } from '@/lib/auth-service'
import type { AuthError } from '@/lib/auth-service'

const PHOTO_MAX_BYTES = 2 * 1024 * 1024 // 2 MB antes do redimensionamento
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const nameSchema = z.object({
  name: z.string().min(2, 'Informe seu nome completo'),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Informe sua senha atual'),
    newPassword: z
      .string()
      .min(8, 'A nova senha precisa de ao menos 8 caracteres')
      .regex(/[A-Za-z]/, 'Inclua ao menos uma letra')
      .regex(/\d/, 'Inclua ao menos um número'),
    confirmPassword: z.string().min(1, 'Confirme a nova senha'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  })

type NameValues = z.infer<typeof nameSchema>
type PasswordValues = z.infer<typeof passwordSchema>

const inputClass =
  'bg-[#000E29]/60 border-white/10 text-white placeholder:text-white/25 focus-visible:ring-[#14CDD7] aria-[invalid=true]:border-[#FF7A85]'

/** Lê um arquivo de imagem e devolve um data URL já redimensionado (máx. 256px). */
async function readImageAsResizedDataUrl(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'))
    reader.readAsDataURL(file)
  })
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Arquivo de imagem inválido.'))
    image.src = dataUrl
  })
  const max = 256
  const scale = Math.min(1, max / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return dataUrl
  ctx.drawImage(img, 0, 0, w, h)
  return canvas.toDataURL('image/jpeg', 0.85)
}

export function AccountSettingsDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { user, updateName, updatePassword, updatePhoto } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [savingPhoto, setSavingPhoto] = useState(false)

  const nameForm = useForm<NameValues>({
    resolver: zodResolver(nameSchema),
    mode: 'onTouched',
    defaultValues: { name: user?.name ?? '' },
  })

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    mode: 'onTouched',
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  if (!user) return null

  async function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error('Formato não suportado. Use JPG, PNG ou WEBP.')
      return
    }
    if (file.size > PHOTO_MAX_BYTES) {
      toast.error('Imagem muito grande (máximo de 2 MB).')
      return
    }
    try {
      setSavingPhoto(true)
      const dataUrl = await readImageAsResizedDataUrl(file)
      const error = await updatePhoto(dataUrl)
      if (error) {
        toast.error(error.message)
      } else {
        toast.success('Foto atualizada.')
      }
    } catch {
      toast.error('Não foi possível processar a imagem.')
    } finally {
      setSavingPhoto(false)
    }
  }

  async function handleRemovePhoto() {
    const error = await updatePhoto(null)
    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Foto removida.')
    }
  }

  async function onNameSubmit(values: NameValues) {
    const error = await updateName(values.name)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success('Nome atualizado.')
    nameForm.reset({ name: values.name.trim() })
  }

  async function onPasswordSubmit(values: PasswordValues) {
    const error: AuthError | null = await updatePassword(values.currentPassword, values.newPassword)
    if (error) {
      if (error.code === 'wrong-password') {
        passwordForm.setError('currentPassword', { message: error.message }, { shouldFocus: true })
      } else {
        passwordForm.setError('newPassword', { message: error.message }, { shouldFocus: true })
      }
      return
    }
    toast.success('Senha alterada com sucesso.')
    passwordForm.reset({ currentPassword: '', newPassword: '', confirmPassword: '' })
  }

  function handleOpenChange(next: boolean) {
    if (next) {
      nameForm.reset({ name: user?.name ?? '' })
      passwordForm.reset({ currentPassword: '', newPassword: '', confirmPassword: '' })
    }
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg border border-[#14CDD7]/15 bg-[#060b14]/95 backdrop-blur-xl text-white gap-0 p-0 overflow-hidden max-h-[90dvh]">
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-white/[0.06] space-y-1.5">
          <DialogTitle className="font-display text-xl font-semibold tracking-tight text-white">
            Configurações da conta
          </DialogTitle>
          <DialogDescription className="text-sm text-white/50">
            Gerencie seus dados de acesso e sua foto de perfil.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-5 border-b border-white/[0.06] flex items-center gap-4">
          <div className="relative">
            <Avatar className="w-16 h-16 border border-white/10">
              {user.photo ? <AvatarImage src={user.photo} alt={`Foto de ${user.name}`} /> : null}
              <AvatarFallback className="bg-gradient-to-br from-[#14CDD7]/30 to-[#3B118D]/50 text-white text-lg font-semibold">
                {getUserInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            {savingPhoto && (
              <span className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                <span
                  className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin"
                  aria-hidden="true"
                />
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-white truncate">{user.name}</p>
            <p className="text-sm text-white/45 truncate">{user.email}</p>
            <p className="text-xs text-white/30 mt-1">
              Membro desde{' '}
              {new Date(user.createdAt).toLocaleDateString('pt-BR', {
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>

        <Tabs defaultValue="perfil" className="flex flex-col min-h-0">
          <TabsList className="bg-transparent border-b border-white/[0.06] rounded-none w-full justify-start gap-1 px-4 pt-2 h-auto">
            <TabsTrigger
              value="perfil"
              className="rounded-t-lg rounded-b-none data-[state=active]:bg-white/[0.06] data-[state=active]:text-white text-white/50 gap-1.5"
            >
              <UserIcon className="w-3.5 h-3.5" aria-hidden="true" />
              Perfil
            </TabsTrigger>
            <TabsTrigger
              value="seguranca"
              className="rounded-t-lg rounded-b-none data-[state=active]:bg-white/[0.06] data-[state=active]:text-white text-white/50 gap-1.5"
            >
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              Segurança
            </TabsTrigger>
          </TabsList>

          <div className="overflow-y-auto">
            <TabsContent value="perfil" className="px-6 py-5 space-y-5 mt-0">
              {/* Foto */}
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={handlePhotoChange}
                  aria-label="Selecionar foto de perfil"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-white/85 gap-2"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={savingPhoto}
                >
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  {user.photo ? 'Alterar foto' : 'Adicionar foto'}
                </Button>
                {user.photo && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-[#FF7A85] hover:text-[#FF7A85] hover:bg-[#FF7A85]/10 gap-2"
                    onClick={handleRemovePhoto}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    Remover
                  </Button>
                )}
              </div>
              <p className="text-xs text-white/35 -mt-2">
                JPG, PNG ou WEBP até 2 MB. A imagem é armazenada no seu navegador.
              </p>

              {/* Nome */}
              <Form {...nameForm}>
                <form
                  noValidate
                  onSubmit={(e) =>
                    nameForm.formState.isSubmitting
                      ? e.preventDefault()
                      : nameForm.handleSubmit(onNameSubmit)(e)
                  }
                  className="space-y-4"
                >
                  <FormField
                    control={nameForm.control}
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
                  <Button
                    type="submit"
                    aria-disabled={nameForm.formState.isSubmitting}
                    disabled={nameForm.formState.isSubmitting}
                    className="w-full h-10 rounded-xl font-semibold text-[#001336] text-sm bg-[linear-gradient(100deg,#14CDD7_0%,#59DB8C_55%,#CCF224_100%)] hover:brightness-105 transition-all disabled:opacity-60 focus-visible:ring-[#14CDD7] focus-visible:ring-offset-[#060b14]"
                  >
                    {nameForm.formState.isSubmitting ? 'Salvando…' : 'Salvar nome'}
                  </Button>
                </form>
              </Form>
            </TabsContent>

            <TabsContent value="seguranca" className="px-6 py-5 mt-0">
              <Form {...passwordForm}>
                <form
                  noValidate
                  onSubmit={(e) =>
                    passwordForm.formState.isSubmitting
                      ? e.preventDefault()
                      : passwordForm.handleSubmit(onPasswordSubmit)(e)
                  }
                  className="space-y-4"
                >
                  <FormField
                    control={passwordForm.control}
                    name="currentPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/75">Senha atual</FormLabel>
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
                  <FormField
                    control={passwordForm.control}
                    name="newPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/75">Nova senha</FormLabel>
                        <p className="text-xs text-white/35">
                          Mínimo de 8 caracteres, com letras e números.
                        </p>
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
                    control={passwordForm.control}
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
                  <Button
                    type="submit"
                    aria-disabled={passwordForm.formState.isSubmitting}
                    disabled={passwordForm.formState.isSubmitting}
                    className="w-full h-10 rounded-xl font-semibold text-[#001336] text-sm bg-[linear-gradient(100deg,#14CDD7_0%,#59DB8C_55%,#CCF224_100%)] hover:brightness-105 transition-all disabled:opacity-60 focus-visible:ring-[#14CDD7] focus-visible:ring-offset-[#060b14]"
                  >
                    {passwordForm.formState.isSubmitting ? 'Alterando…' : 'Alterar senha'}
                  </Button>
                </form>
              </Form>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
