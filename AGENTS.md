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

| Camada          | Tecnologia | Versão     |
| --------------- | ---------- | ---------- |
| Framework       | Next.js    | 16.2.12    |
| Library         | React      | 19.2.4     |
| DOM             | react-dom  | 19.2.4     |
| Linguagem       | TypeScript | ^5         |
| Compilador      | Turbopack  | (incluído) |
| Package Manager | npm        | 11.12.1    |
| Node            | Node.js    | 24.15.0+   |

### Dependências Apenas:

```json
{
  "dependencies": {
    "next": "16.2.12",
    "pg": "^8.23.1",
    "react": "19.2.4",
    "react-dom": "19.2.4"
  },
  "devDependencies": {
    "@types/node": "^24",
    "@types/pg": "^8",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "typescript": "^5",
    "vite": "^6.4.0",
    "vitest": "^5"
  }
}
```

`pg` conecta a aplicação ao PostgreSQL. Vitest e Vite são usados nos testes E2E.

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
  title: 'TabNews IA - Em Construção',
  description: 'TabNews reconstruindo com IA',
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

### GitHub Flow obrigatório

Todo trabalho deve partir da branch `main` atualizada. Não faça commits nem push diretamente em `main`.

Antes de começar uma mudança, sincronize `main` e crie uma branch de trabalho:

```bash
git fetch origin --prune
git switch main
git pull --ff-only origin main
git switch -c <tipo>/<nome-curto>
```

Faça commits na branch de trabalho, publique-a com `git push -u origin <tipo>/<nome-curto>` e abra um pull request para `main`. Aguarde os checks obrigatórios e faça o merge do PR.

Depois do merge, atualize `main` e apague a branch de trabalho local e remota:

```bash
git switch main
git pull --ff-only origin main
git branch -d <tipo>/<nome-curto>
git push origin --delete <tipo>/<nome-curto>
```

Não apague branches com alterações ainda não mescladas ou PRs abertos.

### Para Implementar uma Feature

```
1. Ler este documento (AGENTS.md)
   ↓
2. Sincronizar `main` e criar uma branch de trabalho conforme GitHub Flow
   ↓
3. Consultar .agents/skills/vercel-react-best-practices/REFERENCE.md
   ↓
4. Criar/modificar componentes em app/
   ↓
5. Validar tipos: npx tsc --noEmit
   ↓
6. Build: npm run build
   ↓
7. Commit na branch de trabalho: git commit -m "feat: descrição"
   ↓
8. Push da branch e abertura do PR para main
   ↓
9. Após os checks, fazer merge e apagar as branches local e remota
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
- [ ] Pronto para push da branch de trabalho: `git push -u origin <tipo>/<nome-curto>`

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

| Referência      | URL                                 |
| --------------- | ----------------------------------- |
| Next.js Docs    | https://nextjs.org/docs             |
| React Docs      | https://react.dev                   |
| TypeScript Docs | https://www.typescriptlang.org/docs |
| MDN Web Docs    | https://developer.mozilla.org       |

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

## 🛡️ Checklist de Prevenção - Como Evitar Problemas

Lições aprendidas durante a configuração do ESLint. Use este checklist para evitar problemas similares:

### FASE 1: PLANEJAMENTO (Antes de qualquer comando)

#### ✅ 1.1 - Pesquisar Documentação Oficial

- [ ] Consultar documentação oficial do Next.js
- [ ] Consultar documentação oficial da ferramenta
- [ ] Verificar breaking changes entre versões
- [ ] Listar TODAS as dependências necessárias

#### ✅ 1.2 - Mapear Todas as Dependências

Criar tabela com cada pacote:

```
| Pacote | Versão | Tipo | Dependência de |
|--------|--------|------|----------------|
| pkg-a  | ^1.0   | dev  | pkg-b ^2.0     |
| pkg-b  | ^2.0   | dev  | Nenhuma        |
```

#### ✅ 1.3 - Identificar Conflitos Potenciais

- [ ] pkg-a quer pkg-b ^2.0
- [ ] pkg-c quer pkg-b ^1.0
- [ ] **Conflito identificado** → Planejar solução (--legacy-peer-deps, downgrade, etc)

#### ✅ 1.4 - Listar Todos os Arquivos a Criar

```
[ ] Arquivo 1 (descrição)
[ ] Arquivo 2 (descrição)
[ ] ...
```

#### ✅ 1.5 - Listar Todos os Arquivos a Modificar

```
[ ] package.json - adicionar scripts
[ ] package.json - adicionar "type": "module"
[ ] ...
```

### FASE 2: VALIDAÇÃO DO PLANO (Antes de executar)

#### ✅ 2.1 - Checklist de Completude

Responder SIM a todas:

- [ ] Entendo por que cada dependência é necessária?
- [ ] Identifiquei todos os conflitos de versão?
- [ ] Tenho um plano para resolver cada conflito?
- [ ] Sei exatamente quais arquivos criar?
- [ ] Sei exatamente quais arquivos modificar?
- [ ] Tenho a configuração correta para cada arquivo?
- [ ] Sei qual é a ordem correta de execução?
- [ ] Tenho um teste para validar cada passo?

#### ✅ 2.2 - Ordem de Execução Planejada

Listar passos sequenciais:

```
1. Instalar dependência A
2. Modificar arquivo X
3. Instalar dependência B
4. Criar arquivo Y
5. Testar resultado
```

#### ✅ 2.3 - Teste de Validação para Cada Passo

```
Passo 1: npm install pkg-a
└─ Validar: npm list pkg-a | grep pkg-a

Passo 2: Modificar package.json
└─ Validar: grep '"chave"' package.json

Passo 3: Criar arquivo config.js
└─ Validar: test -f config.js && echo "OK"
```

### FASE 3: EXECUÇÃO COM VALIDAÇÃO

#### ✅ 3.1 - Executar Um Passo Por Vez

- Nunca múltiplos passos simultâneos
- Validar cada passo imediatamente após executar
- Se falhar, investigar antes de continuar

#### ✅ 3.2 - Documentar Durante Execução

Para cada ação:

```
## Passo N: [Nome]
- Comando: ...
- Resultado: ✅ Sucesso / ❌ Erro
- Notas: ...
```

### FASE 4: DOCUMENTAÇÃO APÓS CONCLUSÃO

#### ✅ 4.1 - Registrar Todos os Problemas Encontrados

```
## Problema 1: [Nome]
- O que é?
- Por quê aconteceu?
- Como foi resolvido?
- Lição aprendida?
```

#### ✅ 4.2 - Registrar Todas as Decisões

```
## Decisão: Usar --legacy-peer-deps
- Razão: Conflito entre pkg-a@^10 e pkg-b@^9
- Risco: Baixo
- Alternativa: Downgrade pkg-a
```

---

## 🎯 Exemplo Real: ESLint Configuration

**O que deu errado**: Pulei passos, resultando em 7 problemas

**Se tivesse seguido o checklist**:

### FASE 1

```
❌ Problema detectado: "type": "module" não estava no plano
✅ Solução: Adicionar à lista de modificações antes de começar
```

### FASE 2

```
❌ Problema detectado: @eslint/js conflita com eslint@9
✅ Solução: Usar --legacy-peer-deps (identificado no plano)
```

### FASE 3

```
✅ Passo 1: Instalar ESLint → validado antes de próximo passo
✅ Passo 2: Modificar package.json → validado
✅ Passo 3: Criar .eslintrc.json → validado
(Nenhuma surpresa porque tudo estava no plano)
```

### FASE 4

```
✅ Todos os problemas documentados
✅ Todas as soluções registradas
✅ Lições aprendidas capturadas
```

**Resultado**: 0 problemas durante execução (todos identificados no plano)

---

## 📝 Notas

- Este documento deve estar sempre atualizado
- Agentes devem consultar este documento primeiro
- Skills devem ser consultadas durante implementação
- Padrões devem ser consistentes
- **Sempre seguir o checklist de prevenção para novas features**

---

## 🔧 Configuração ESLint

Este projeto usa **ESLint 9** com **eslint-config-next** seguindo a documentação mais atualizada do Next.js.

### Versões

- ESLint: 9.39.5
- eslint-config-next: 16.5.3
- typescript-eslint: 8.79.0
- @eslint/js: 10.0.1

### Arquivos de Configuracao

- .github/workflows/eslint.yml: executa npm run lint.
- .github/workflows/prettier.yml: executa npm run format:check.
- .github/workflows/vitest.yml: executa npm test, que faz o build e os testes HTTP de producao.

Cada workflow instala dependencias com npm ci --legacy-peer-deps e publica um status separado no pull request.

### Fluxo de Trabalho com GitHub Actions

1. npm run lint verifica ESLint.
2. npm run format:check verifica formatacao.
3. npm test compila a aplicacao e roda os testes HTTP do Vitest.
4. Push e pull request para main ou develop executam os tres workflows separadamente.

### Teste de Validação

Teste realizado em PR #1 (`test/workflow-validation`):

| Check      | Status | Tempo |
| ---------- | ------ | ----- |
| Checkout   | ✅     | <5s   |
| Setup Node | ✅     | ~10s  |
| Install    | ✅     | ~15s  |
| Prettier   | ✅/❌  | ~5s   |
| ESLint     | ✅/❌  | ~5s   |
| TypeScript | ✅     | ~10s  |
| Build      | ✅     | ~30s  |
| **Total**  | -      | ~80s  |

**Resultado**: Workflow executou com sucesso e comentou resultados no PR ✅

### Como Desabilitar Checks Temporariamente

Se precisar contornar temporariamente (NÃO recomendado):

```bash
# Pular pre-commit hook (apenas Husky local)
git commit --no-verify

# Pular GitHub Actions (não é possível, design proposital)
# Use: corrigir o código ou abrir issue se for necessário
```

### Monitoramento

- Ver histórico: https://github.com/gmatosc/tabnews_ia/actions
- Ver PR checks: Aba "Checks" do PR
- Logs detalhados: Clique em "Details" próximo ao check

---

## ✨ Resumo

| Aspecto       | Descrição                                       |
| ------------- | ----------------------------------------------- |
| **Framework** | Next.js 16.2.12                                 |
| **Linguagem** | TypeScript 5                                    |
| **Estilo**    | Minimal, sem UI frameworks                      |
| **Padrão**    | Componentes React Server/Client                 |
| **Skills**    | vercel-react-best-practices (70 regras)         |
| **Commits**   | feat/fix/refactor/perf/docs/style/chore         |
| **Validação** | npm run build + npx tsc --noEmit + npm run lint |
| **Linter**    | ESLint 9 com Flat Config                        |

---

**Versão**: 2.0  
**Última atualização**: 2024  
**Mantido por**: Agentes de IA + Developers

---

## Regra obrigatória de testes E2E para rotas

- Toda rota nova ou alterada deve ter pelo menos um teste E2E que faça uma requisição HTTP ao servidor real iniciado pelo comando `npm test`.
- Não substitua o servidor, o handler da rota ou suas integrações por mocks nesses testes.
- Se a rota acessar o banco, o teste deve usar o PostgreSQL real iniciado pelo Docker Compose.
- Localmente, inicie o banco com `docker compose up -d --wait` antes de executar `npm test`; o CI inicia e encerra o banco automaticamente.
- Valide o status HTTP e os dados importantes da resposta.
- Ao adicionar uma rota, atualize `tests/production-smoke.test.ts` com a cobertura E2E correspondente.
