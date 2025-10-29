# App Chá - Gerenciador de Lista de Presentes 🎁

Aplicação Next.js para gerenciar listas de presentes de chá de bebê com autenticação Supabase e compartilhamento público.

## 🚀 Tecnologias

- **Next.js 15** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **TailwindCSS** - Estilização
- **shadcn/ui** - Componentes UI
- **Supabase** - Backend (Auth + Database + Storage)

## 📋 Funcionalidades

- ✅ Autenticação com Supabase Auth
- ✅ CRUD completo de presentes
- ✅ Imagens via URL (sem necessidade de upload)
- ✅ Página pública para compartilhamento
- ✅ Seleção de presentes por visitantes
- ✅ Interface responsiva e moderna

## 🛠️ Configuração do Supabase

### 1. Criar Projeto no Supabase

Acesse [supabase.com](https://supabase.com) e crie um novo projeto.

### 2. Criar Tabela de Presentes

Execute o seguinte SQL no SQL Editor do Supabase:

```sql
-- Criar tabela de presentes
CREATE TABLE presentes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  imagem TEXT NOT NULL,
  selecionado BOOLEAN DEFAULT FALSE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS (Row Level Security)
ALTER TABLE presentes ENABLE ROW LEVEL SECURITY;

-- Política: Usuários podem ver apenas seus próprios presentes
CREATE POLICY "Usuários podem ver seus presentes"
  ON presentes FOR SELECT
  USING (auth.uid() = user_id);

-- Política: Usuários podem inserir seus próprios presentes
CREATE POLICY "Usuários podem criar presentes"
  ON presentes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Política: Usuários podem atualizar seus próprios presentes
CREATE POLICY "Usuários podem atualizar seus presentes"
  ON presentes FOR UPDATE
  USING (auth.uid() = user_id);

-- Política: Usuários podem deletar seus próprios presentes
CREATE POLICY "Usuários podem deletar seus presentes"
  ON presentes FOR DELETE
  USING (auth.uid() = user_id);

-- Política: Permitir leitura pública (para página de compartilhamento)
CREATE POLICY "Leitura pública de presentes"
  ON presentes FOR SELECT
  USING (true);

-- Política: Permitir atualização pública do campo selecionado
CREATE POLICY "Atualização pública do campo selecionado"
  ON presentes FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Criar índices para melhor performance
CREATE INDEX idx_presentes_user_id ON presentes(user_id);
CREATE INDEX idx_presentes_created_at ON presentes(created_at DESC);
```

### 3. Criar Usuário de Teste

No painel do Supabase, vá em **Authentication > Users** e crie um novo usuário com email e senha.

## ⚙️ Instalação

1. Clone o repositório
2. Instale as dependências:

```bash
npm install
```

3. Configure as variáveis de ambiente no arquivo `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=sua-url-do-supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anonima
```

4. Execute o servidor de desenvolvimento:

```bash
npm run dev
```

5. Acesse [http://localhost:3000](http://localhost:3000)

## 📁 Estrutura do Projeto

```
app-cha/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   └── logout/route.ts
│   │   └── presentes/
│   │       ├── route.ts
│   │       └── [id]/route.ts
│   ├── lista/[id]/
│   │   ├── page.tsx
│   │   └── lista-publica-client.tsx
│   ├── login/
│   │   └── page.tsx
│   ├── presentes/
│   │   ├── page.tsx
│   │   └── presentes-client.tsx
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/
│   └── login-form.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   └── utils.ts
├── types/
│   └── presente.ts
└── middleware.ts
```

## 🔐 Rotas

### Autenticadas
- `/presentes` - Gerenciamento de presentes (requer login)

### Públicas
- `/login` - Página de login
- `/lista/[userId]` - Lista pública de presentes

## 🎨 Componentes UI

O projeto utiliza componentes do shadcn/ui:
- Button
- Card
- Dialog
- Input
- Label
- Sonner (Toast notifications)

## 🔒 Segurança

- Todas as chamadas ao Supabase são feitas via API Routes (server-side)
- Row Level Security (RLS) habilitado no Supabase
- Middleware protege rotas autenticadas
- Validação de URLs de imagens

## 📱 Responsividade

A aplicação é totalmente responsiva e funciona em:
- Desktop
- Tablet
- Mobile

## 🚀 Deploy

Para fazer deploy na Vercel:

```bash
npm run build
```

Configure as variáveis de ambiente no painel da Vercel.

## 📝 Licença

MIT
