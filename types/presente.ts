export interface Presente {
  id: string
  nome: string
  imagem: string
  selecionado: boolean
  user_id: string
  created_at: string
  updated_at: string
}

export interface CreatePresenteDTO {
  nome: string
  imagem: string
}

export interface UpdatePresenteDTO {
  nome?: string
  imagem?: string
  selecionado?: boolean
}
