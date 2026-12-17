import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { Tema } from '@/services/temas'

interface TemaDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Tema em edição; null = criar um novo. */
  tema: Tema | null
  onSave: (titulo: string, orientacao: string) => Promise<void>
}

/**
 * Criação e edição de um tema da barra lateral.
 *
 * Dois campos, porque o tema tem duas partes com papéis diferentes: o TÍTULO é o
 * que aparece na sidebar (curto, para achar rápido) e a ORIENTAÇÃO é o texto que
 * vai pré-preenchido no campo de mensagem ao abrir a consulta.
 */
export function TemaDialog({ open, onOpenChange, tema, onSave }: TemaDialogProps) {
  const [titulo, setTitulo] = useState('')
  const [orientacao, setOrientacao] = useState('')
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (open) {
      setTitulo(tema?.titulo ?? '')
      setOrientacao(tema?.orientacao ?? '')
      setSalvando(false)
    }
  }, [open, tema])

  const podeSalvar = titulo.trim().length > 0 && orientacao.trim().length > 0 && !salvando

  async function handleSave() {
    if (!podeSalvar) return
    setSalvando(true)
    try {
      await onSave(titulo.trim(), orientacao.trim())
      onOpenChange(false)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{tema ? 'Editar tema' : 'Novo tema'}</DialogTitle>
          <DialogDescription>
            O tema vira um atalho na barra lateral: ao clicar nele, a consulta abre com o texto
            pronto para enviar.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="tema-titulo">Nome do tema</Label>
            <Input
              id="tema-titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ex.: Escopo e SLA"
              maxLength={80}
              autoFocus
            />
            <p className="text-xs text-muted-foreground">
              É o que aparece na barra lateral. Use algo curto e reconhecível.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tema-orientacao">O que perguntar</Label>
            <Textarea
              id="tema-orientacao"
              value={orientacao}
              onChange={(e) => setOrientacao(e.target.value)}
              placeholder="Ex.: Quais são os serviços previstos no escopo e os prazos de SLA por prioridade?"
              rows={4}
              maxLength={2000}
            />
            <p className="text-xs text-muted-foreground">
              Vai pré-preenchido no campo de mensagem. Você pode ajustar antes de enviar.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={salvando}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!podeSalvar}>
            {salvando ? 'Salvando…' : tema ? 'Salvar' : 'Criar tema'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
