-- ============================================
-- CONFIGURAÇÃO DO SUPABASE PARA APP CHÁ
-- ============================================

-- 1. CRIAR TABELA DE PRESENTES
-- ============================================

CREATE TABLE presentes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  imagem TEXT NOT NULL,
  selecionado BOOLEAN DEFAULT FALSE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. HABILITAR ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE presentes ENABLE ROW LEVEL SECURITY;

-- 3. POLÍTICAS DE SEGURANÇA PARA TABELA PRESENTES
-- ============================================

-- Política: Usuários autenticados podem ver seus próprios presentes
CREATE POLICY "Usuários podem ver seus presentes"
  ON presentes FOR SELECT
  USING (auth.uid() = user_id);

-- Política: Usuários autenticados podem inserir seus próprios presentes
CREATE POLICY "Usuários podem criar presentes"
  ON presentes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Política: Usuários autenticados podem atualizar seus próprios presentes
CREATE POLICY "Usuários podem atualizar seus presentes"
  ON presentes FOR UPDATE
  USING (auth.uid() = user_id);

-- Política: Usuários autenticados podem deletar seus próprios presentes
CREATE POLICY "Usuários podem deletar seus presentes"
  ON presentes FOR DELETE
  USING (auth.uid() = user_id);

-- Política: Permitir leitura pública (para página de compartilhamento)
CREATE POLICY "Leitura pública de presentes"
  ON presentes FOR SELECT
  USING (true);

-- Política: Permitir atualização pública do campo selecionado
-- (para visitantes marcarem presentes na lista pública)
CREATE POLICY "Atualização pública do campo selecionado"
  ON presentes FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- 4. CRIAR ÍNDICES PARA MELHOR PERFORMANCE
-- ============================================

CREATE INDEX idx_presentes_user_id ON presentes(user_id);
CREATE INDEX idx_presentes_created_at ON presentes(created_at DESC);

-- ============================================
-- INSTRUÇÕES FINAIS
-- ============================================
-- 
-- 1. Execute este script no SQL Editor do Supabase
-- 2. Crie um usuário de teste em Authentication > Users
-- 3. Configure as variáveis de ambiente no .env.local
-- 4. Execute npm run dev e faça login com o usuário criado
-- 5. Use URLs públicas de imagens (ex: Unsplash, Imgur, etc)
--
-- ============================================
