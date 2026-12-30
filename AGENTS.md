# Guia para Agentes de IA

Este documento descreve a estrutura do projeto TabNews IA e como agentes de IA podem navegar, entender e contribuir ao código.

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Estrutura do Projeto](#estrutura-do-projeto)
3. [Tecnologias](#tecnologias)
4. [Como Começar](#como-começar)
5. [Arquivos Chave](#arquivos-chave)
6. [Padrões de Desenvolvimento](#padrões-de-desenvolvimento)
7. [Fluxo de Trabalho](#fluxo-de-trabalho)
8. [Skills Disponíveis](#skills-disponíveis)
9. [Checklist para Agentes](#checklist-para-agentes)

---

## 🎯 Visão Geral

**TabNews IA** é uma aplicação Next.js minimalista em fase de construção. O projeto foi intencionalmente simplificado para facilitar novas implementações e manter código legível.

**Status**: Em Construção (v0.1.0)  
**Linguagem**: TypeScript + React  
**Framework**: Next.js 16.2.12

---

## 🏗️ Estrutura do Projeto

```
tabnews_ia/
├── app/
│   ├── layout.tsx          # Layout raiz da aplicação (SSR)
│   ├── page.tsx            # Página principal ("Em Construção")
│   └── globals.css         # Estilos globais
│
├── .agents/
│   └── skills/
│       └── vercel-react-best-practices/  # Skill de otimização
│
├── .claude/
│   └── skills/             # Symlink para Claude Code
│
├── node_modules/           # Dependências (npm install)
├── .next/                  # Build cache
│
├── package.json            # Dependências do projeto
├── package-lock.json       # Lock file
├── tsconfig.json           # Configuração TypeScript
├── next.config.ts          # Configuração Next.js
├── .gitignore              # Git config
└── skills-lock.json        # Lock das skills
```

---

## 🛠️ Tecnologias

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| Framework | Next.js | 16.2.12 |
| Library | React | 19.2.4 |
| DOM | react-dom | 19.2.4 |
| Linguagem | TypeScript | ^5 |
| Compilador | Turbopack | (incluído) |
| Package Manager | npm | 11.12.1 |
| Node | Node.js | 24.15.0+ |

### Dependências Apenas:

```json
{
  "dependencies": {
    "next": "16.2.12",
    "react": "19.2.4",
    "react-dom": "19.2.4"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "typescript": "^5"
  }
}
```

**Nenhuma dependência de utilidade ou UI framework** - apenas essencial.

---

## 🚀 Como Começar

### 1. Setup Inicial

```bash
# Clonar repositório
git clone https://github.com/gmatosc/tabnews_ia.git
cd tabnews_ia

# Instalar dependências
npm install
```

### 2. Desenvolvimento Local

```bash
# Iniciar servidor de desenvolvimento
npm run dev

# Acesse: http://localhost:3000
```

### 3. Build para Produção

```bash
# Build otimizado
npm run build

# Iniciar servidor
npm start
```

### 4. Validação de Código

```bash
# Verificar tipos TypeScript
npx tsc --noEmit

# Build deve passar
npm run build
```

---

## 📁 Arquivos Chave

### `app/page.tsx`

**Propósito**: Página principal da aplicação

**Responsabilidades**:
- Renderizar conteúdo da página "Em Construção"
- Usar classes CSS do `globals.css`
- Exportar componente React padrão

**Exemplo**:
```tsx
export default function Home() {
  return (
    <main>
      <h1>Em Construção</h1>
      <p>Estamos trabalhando nisso...</p>
    </main>
  );
}
```

### `app/layout.tsx`

**Propósito**: Layout raiz da aplicação (Server Component)

**Responsabilidades**:
- Definir metadados (título, descrição)
- Importar e renderizar `globals.css`
- Renderizar estrutura HTML base (`<html>`, `<body>`)
- Envolver children com layout

**Exemplo**:
```tsx
export const metadata = {
  title: "TabNews IA - Em Construção",
  description: "TabNews reconstruindo com IA",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
```

### `app/globals.css`

**Propósito**: Estilos globais da aplicação

**Inclui**:
- Reset CSS (margin, padding, box-sizing)
- Estilos do `body` (background, font-family, cor)
- Estilos da `main` (flex, centering)
- Responsividade básica

**Exemplo**:
```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  background-color: #1a1a2e;
  color: #fff;
  font-family: system-ui, sans-serif;
}

main {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
```

---

## 💻 Padrões de Desenvolvimento

### Componentes

- **Função**: Todos os componentes são funções (não classes)
- **Exportação**: `export default function NomeComponente() { ... }`
- **TypeScript**: Type safety obrigatório
- **Props**: Tipadas explicitamente

```tsx
interface Props {
  title: string;
  description?: string;
}

export default function Card({ title, description }: Props) {
  return <div>{title}</div>;
}
```

### Estilos

- **CSS Puro**: Preferência por CSS puro em `globals.css`
- **CSS Modules**: Usar se necessário em `page.module.css`
- **Inline Styles**: Evitar (usar CSS classes)
- **Tailwind/UnocSS**: Não usar (keep minimal)

### TypeScript

- **Tipos explícitos**: Sempre definir tipos de função
- **Interfaces**: Para estruturas de dados
- **Type annotations**: Em parâmetros e retornos

```tsx
// ✅ Bom
function handleClick(e: React.MouseEvent): void {
  console.log(e.type);
}

// ❌ Evitar
function handleClick(e: any) {
  console.log(e.type);
}
```

### Commits

Padrão de commits descritivos:

```
feat: adicionar nova funcionalidade
fix: corrigir bug ou issue
refactor: reorganizar código sem mudar comportamento
perf: otimizações de performance
docs: atualizar documentação
style: mudanças de CSS/estilo
chore: limpeza ou manutenção
test: adicionar ou atualizar testes
```

**Exemplos**:
```
feat: adicionar página de sobre
fix: corrigir layout em mobile
docs: atualizar AGENTS.md
perf: lazy load componente pesado
```

---

## 🔄 Fluxo de Trabalho

### Para Implementar uma Feature

```
1. Ler este documento (AGENTS.md)
   ↓
2. Consultar .agents/skills/vercel-react-best-practices/REFERENCE.md
   ↓
3. Criar/modificar componentes em app/
   ↓
4. Validar tipos: npx tsc --noEmit
   ↓
5. Build: npm run build
   ↓
6. Commit: git commit -m "feat: descrição"
   ↓
7. Push: git push origin main
```

### Para Revisar Código

```
1. Verificar tipos: npx tsc --noEmit
   ↓
2. Build: npm run build
   ↓
3. Consultar best practices da skill
   ↓
4. Validar padrões do projeto
   ↓
5. Sugerir otimizações
```

### Para Otimizar

```
1. Consultar .agents/skills/vercel-react-best-practices/
   ↓
2. Identificar oportunidades de otimização
   ↓
3. Lazy load componentes pesados
   ↓
4. Usar Server Components
   ↓
5. Paralelizar requisições
   ↓
6. Test & commit
```

---

## 🎓 Skills Disponíveis

### vercel-react-best-practices

Skill com 70 regras de otimização de React/Next.js pela Vercel.

**Localização**:
```
.agents/skills/vercel-react-best-practices/
├── README.md
├── REFERENCE.md
├── SKILL.md
└── rules/
    ├── async-*.md        (5 regras)
    ├── bundle-*.md       (6 regras)
    ├── server-*.md       (9 regras)
    ├── rerender-*.md     (12 regras)
    ├── rendering-*.md    (10 regras)
    ├── client-*.md       (4 regras)
    ├── js-*.md           (13 regras)
    └── advanced-*.md     (4 regras)
```

**Como Usar**:
1. Consultar `REFERENCE.md` para overview rápido
2. Ler regras específicas conforme necessário
3. Aplicar ao código durante implementação/review

**Áreas Cobertas**:
- Eliminating Waterfalls (async patterns)
- Bundle Size Optimization
- Server-Side Performance
- Client-Side Data Fetching
- Re-render Optimization
- Rendering Performance
- JavaScript Performance
- Advanced Patterns

---

## ✅ Checklist para Agentes

### Antes de Implementar

- [ ] Li `AGENTS.md` completamente
- [ ] Entendi a estrutura do projeto
- [ ] Consultei `.agents/skills/vercel-react-best-practices/REFERENCE.md`
- [ ] Defini tipos TypeScript claramente
- [ ] Planejei mudanças

### Durante Implementação

- [ ] Seguindo padrões do projeto
- [ ] TypeScript validado (`npx tsc --noEmit`)
- [ ] Build passa (`npm run build`)
- [ ] CSS bem organizado
- [ ] Código legível

### Antes de Commit

- [ ] Build sem erros: `npm run build`
- [ ] TypeScript sem erros: `npx tsc --noEmit`
- [ ] Código segue padrões
- [ ] Mensagem de commit descritiva
- [ ] Sem código comentado ou console.logs

### Antes de Push

- [ ] Verificou mudanças: `git diff`
- [ ] Commit está correto: `git log -1`
- [ ] Branch está atualizado
- [ ] Pronto para push: `git push origin main`

---

## 🚫 O que NÃO Fazer

- ❌ Adicionar dependências sem consulta
- ❌ Mudar estrutura de pastas arbitrariamente
- ❌ Commitar código com erros TypeScript
- ❌ Commitar sem passar build
- ❌ Force push em main
- ❌ Usar `git reset --hard` despreocupadamente
- ❌ Deletar arquivos sem verificar uso
- ❌ Inline styles (usar CSS)
- ❌ Magic numbers (usar constantes)
- ❌ Console.logs em produção

---

## 🔗 Referências Rápidas

| Referência | URL |
|------------|-----|
| Next.js Docs | https://nextjs.org/docs |
| React Docs | https://react.dev |
| TypeScript Docs | https://www.typescriptlang.org/docs |
| MDN Web Docs | https://developer.mozilla.org |

---

## 📞 Questões Comuns

### P: Como começo a trabalhar no projeto?

**R**: 
1. Leia `AGENTS.md` (este arquivo)
2. Execute `npm install` e `npm run dev`
3. Abra `http://localhost:3000`
4. Comece fazendo mudanças em `app/`

### P: Por que minimal? Sem UI frameworks?

**R**: O projeto foi intencionalmente simplificado para:
- Facilitar novas implementações
- Manter código legível
- Reduzir dependências desnecessárias
- Permitir escalabilidade futura

### P: Como valido meu código?

**R**: 
```bash
npm run build      # Build deve passar
npx tsc --noEmit   # TypeScript sem erros
```

### P: Como faço um bom commit?

**R**: 
```bash
git commit -m "tipo: descrição clara"
# Exemplo: "feat: adicionar página de sobre"
```

### P: Como otimizo código?

**R**: Consulte `.agents/skills/vercel-react-best-practices/REFERENCE.md`

### P: Posso mudar dependências?

**R**: Preferir minimal. Adições devem ser:
- Bem justificadas
- Testadas
- Consultar primeiro

### P: Como faço deploy?

**R**: O projeto é pré-configurado para Vercel. Push em `main` dispara deploy automático.

---

## 🎓 Aprendizado

Para aprender mais:

1. **Estrutura**: Leia `app/layout.tsx` e `app/page.tsx`
2. **Estilos**: Leia `app/globals.css`
3. **Build**: Execute `npm run build` e veja output
4. **TypeScript**: Use `npx tsc --noEmit` para validar
5. **Best Practices**: Consulte skill `vercel-react-best-practices`

---

## 📝 Notas

- Este documento deve estar sempre atualizado
- Agentes devem consultar este documento primeira
- Skills devem ser consultadas durante implementação
- Padrões devem ser consistentes

---

## ✨ Resumo

| Aspecto | Descrição |
|---------|-----------|
| **Framework** | Next.js 16.2.12 |
| **Linguagem** | TypeScript 5 |
| **Estilo** | Minimal, sem UI frameworks |
| **Padrão** | Componentes React Server/Client |
| **Skills** | vercel-react-best-practices (70 regras) |
| **Commits** | feat/fix/refactor/perf/docs/style/chore |
| **Validação** | npm run build + npx tsc --noEmit |

---

**Versão**: 1.0  
**Última atualização**: 2024  
**Mantido por**: Agentes de IA + Developers
