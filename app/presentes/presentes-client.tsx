'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { Presente } from '@/types/presente'
import { useRouter } from 'next/navigation'
import { Trash2, Edit, Plus, LogOut, Share2, Copy } from 'lucide-react'
import Image from 'next/image'

interface PresentesClientProps {
  userId: string
}

export function PresentesClient({ userId }: PresentesClientProps) {
  const [presentes, setPresentes] = useState<Presente[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingPresente, setEditingPresente] = useState<Presente | null>(null)
  const [nome, setNome] = useState('')
  const [imagem, setImagem] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const router = useRouter()

  const fetchPresentes = async () => {
    try {
      const response = await fetch(`/api/presentes?userId=${userId}`)
      const data = await response.json()
      setPresentes(data)
    } catch (error) {
      toast.error('Erro ao carregar presentes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPresentes()
  }, [userId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      if (!imagem && !editingPresente) {
        toast.error('URL da imagem é obrigatória')
        setSubmitting(false)
        return
      }

      const url = editingPresente
        ? `/api/presentes/${editingPresente.id}`
        : '/api/presentes'
      const method = editingPresente ? 'PATCH' : 'POST'

      const body: any = { nome }
      if (imagem) {
        body.imagem = imagem
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const data = await response.json()
        toast.error(data.error || 'Erro ao salvar presente')
        return
      }

      toast.success(
        editingPresente
          ? 'Presente atualizado com sucesso!'
          : 'Presente criado com sucesso!'
      )
      setDialogOpen(false)
      resetForm()
      fetchPresentes()
    } catch (error) {
      toast.error('Erro ao salvar presente')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja deletar este presente?')) {
      return
    }

    try {
      const response = await fetch(`/api/presentes/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        toast.error('Erro ao deletar presente')
        return
      }

      toast.success('Presente deletado com sucesso!')
      fetchPresentes()
    } catch (error) {
      toast.error('Erro ao deletar presente')
    }
  }

  const handleEdit = (presente: Presente) => {
    setEditingPresente(presente)
    setNome(presente.nome)
    setImagem(presente.imagem)
    setDialogOpen(true)
  }

  const resetForm = () => {
    setNome('')
    setImagem('')
    setEditingPresente(null)
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/login')
      router.refresh()
    } catch (error) {
      toast.error('Erro ao fazer logout')
    }
  }

  const handleCopyLink = async () => {
    const link = `${window.location.origin}/lista/${userId}`
    
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(link)
        toast.success('Link copiado para a área de transferência!')
      } else {
        // Fallback para navegadores mais antigos
        const textArea = document.createElement('textarea')
        textArea.value = link
        textArea.style.position = 'fixed'
        textArea.style.left = '-999999px'
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        toast.success('Link copiado para a área de transferência!')
      }
    } catch (error) {
      toast.error('Erro ao copiar link. Tente novamente.')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Carregando...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Meus Presentes
            </h1>
            <p className="text-gray-600 mt-1">
              Gerencie sua lista de presentes
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleCopyLink}
              className="gap-2 cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
              Compartilhar Lista
            </Button>
            <Button variant="outline" onClick={handleLogout} className="gap-2 cursor-pointer">
              <LogOut className="h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                resetForm()
                setDialogOpen(true)
              }}
              className="mb-6 gap-2 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Adicionar Presente
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingPresente ? 'Editar Presente' : 'Novo Presente'}
              </DialogTitle>
              <DialogDescription>
                {editingPresente
                  ? 'Atualize as informações do presente'
                  : 'Adicione um novo presente à sua lista'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="nome">Nome do Presente</Label>
                  <Input
                    id="nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex: Carrinho de bebê"
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="imagem">URL da Imagem</Label>
                  <Input
                    id="imagem"
                    type="url"
                    value={imagem}
                    onChange={(e) => setImagem(e.target.value)}
                    placeholder="https://exemplo.com/imagem.jpg"
                    required={!editingPresente}
                    disabled={submitting}
                  />
                  {editingPresente && (
                    <p className="text-sm text-gray-500">
                      Deixe em branco para manter a imagem atual
                    </p>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false)
                    resetForm()
                  }}
                  disabled={submitting}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Salvando...' : 'Salvar'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {presentes.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">
                Nenhum presente cadastrado ainda. Clique em &quot;Adicionar
                Presente&quot; para começar!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {presentes.map((presente) => (
              <Card key={presente.id} className="overflow-hidden">
                <div className="relative h-48 bg-gray-100">
                  <Image
                    src={presente.imagem}
                    alt={presente.nome}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  {presente.selecionado && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                      Selecionado
                    </div>
                  )}
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{presente.nome}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(presente)}
                      className="flex-1 gap-2 cursor-pointer"
                    >
                      <Edit className="h-4 w-4" />
                      Editar
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(presente.id)}
                      className="flex-1 gap-2 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                      Deletar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
