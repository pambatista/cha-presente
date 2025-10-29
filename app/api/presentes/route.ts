import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    let query = supabase
      .from('presentes')
      .select('*')
      .order('created_at', { ascending: false })

    if (userId) {
      query = query.eq('user_id', userId)
    }

    const { data, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Erro ao buscar presentes' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    
    // Verificar autenticação
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { nome, imagem } = await request.json()

    if (!nome || !imagem) {
      return NextResponse.json(
        { error: 'Nome e URL da imagem são obrigatórios' },
        { status: 400 }
      )
    }

    // Validar se é uma URL válida
    try {
      new URL(imagem)
    } catch {
      return NextResponse.json(
        { error: 'URL da imagem inválida' },
        { status: 400 }
      )
    }

    // Criar registro do presente
    const { data, error } = await supabase
      .from('presentes')
      .insert({
        nome,
        imagem,
        selecionado: false,
        user_id: user.id,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Erro ao criar presente' },
      { status: 500 }
    )
  }
}
