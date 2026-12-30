# Configuração ESLint

Documentação sobre a configuração de ESLint no projeto TabNews IA.

## 📋 Visão Geral

Este projeto usa **ESLint 9** com **eslint-config-next** seguindo a documentação mais atualizada do Next.js.

**Versões**:
- ESLint: 9.39.5
- eslint-config-next: 16.5.3
- typescript-eslint: 8.79.0
- @eslint/js: 10.0.1

## 🔧 Configuração

### Arquivos

#### `.eslintrc.json`

Configuração compatível com `eslint-config-next` para suporte legado:

```json
{
  "extends": "next/core-web-vitals"
}
```

#### `eslint.config.js`

Configuração principal no formato ESLint 9+ (Flat Config):

```javascript
import js from '@eslint/js';
import typescript from 'typescript-eslint';
import nextPlugin from '@next/eslint-plugin-next';

export default [
  {
    ignores: ['node_modules/', '.next/', 'out/', 'build/', '.git/'],
  },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      sourceType: 'module',
      ecmaVersion: 2024,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
  },
  ...typescript.configs.recommended,
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: {
      '@next/next': nextPlugin,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },
];
```

## 🚀 Como Usar

### Verificar Erros

```bash
npm run lint
```

Ou com npx:

```bash
npx eslint . --no-fix
```

### Corrigir Erros Automaticamente

```bash
npx eslint . --fix
```

### Verificar Arquivo Específico

```bash
npx eslint app/page.tsx --no-fix
```

## 🐛 Erros Detectados

### Erros Atuais

```
app/layout.tsx
  12:13  error  'React' is not defined  no-undef
```

**Descrição**: Import `React` não está sendo utilizado no escopo.

**Por quê**: Em Next.js com App Router e TypeScript, React Server Components não precisam importar React. Mas ESLint detecta a falta quando há sintaxe JSX.

**Solução** (quando implementada):
- Remover import não utilizado
- Ou adicionar regra para Server Components

## 📋 Regras Incluídas

### Da `eslint-config-next`:

- Core Web Vitals recommendations
- Next.js specific rules
- React best practices
- TypeScript support

### Core Rules:

- JavaScript recommendations (@eslint/js)
- TypeScript recommendations (typescript-eslint)
- Next.js plugin recommendations (@next/next)

## 🔗 Plugins

### @next/eslint-plugin-next

Plugin oficial do Next.js que valida:
- Uso correto de Image components
- Scripts otimizados
- Font optimization
- Link components
- Dynamic imports
- E outras best practices

## 📚 Referências

- [ESLint Official Docs](https://eslint.org/docs/)
- [ESLint Flat Config](https://eslint.org/docs/latest/use/configure/migration-guide)
- [Next.js ESLint Config](https://nextjs.org/docs/app/building-your-application/configuring/eslint)
- [typescript-eslint](https://typescript-eslint.io/)

## ⚙️ Scripts Disponíveis

```json
{
  "scripts": {
    "lint": "next lint"
  }
}
```

## 🛠️ Dependências Dev

```json
{
  "devDependencies": {
    "eslint": "^9.39.5",
    "eslint-config-next": "^16.5.3",
    "@eslint/js": "^10.0.1",
    "@next/eslint-plugin-next": "^16.5.3",
    "typescript-eslint": "^8.79.0"
  }
}
```

## 📖 Configurações por Arquivo

### TypeScript Files (.ts, .tsx)

- typescript-eslint recommended rules
- JSX/TSX support habilitado
- Type checking enabled

### JavaScript Files (.js, .jsx)

- ESLint recommended rules
- JSX support habilitado
- Module syntax

## 🚫 Arquivos Ignorados

```
node_modules/
.next/
out/
build/
.git/
```

## 💡 Tips

1. **Execute lint regularmente** durante development
2. **Conserte erros** antes de fazer commit
3. **Configure IDE** para mostrar erros em tempo real
4. **Leia as regras** em `.agents/skills/vercel-react-best-practices/`

## 🔄 Fluxo de Trabalho Recomendado

```
1. Implementar código
   ↓
2. npm run lint
   ↓
3. Revisar erros
   ↓
4. Corrigir (manual ou npx eslint . --fix)
   ↓
5. Validar: npm run lint (sem erros)
   ↓
6. Commit
```

## ❌ Erros Conhecidos

### MODULE_TYPELESS_PACKAGE_JSON

```
Warning: Module type of file is not specified
```

**Solução**: Adicionar `"type": "module"` ao package.json ✅

### TypeScript Parsing Errors

Se encontrar `Parsing error: Unexpected token`, verifique:
- typescript-eslint está instalado
- Parser está configurado
- tsconfig.json é válido

## 📌 Notas Importantes

- ESLint 9+ usa "Flat Config" (eslint.config.js)
- .eslintrc.json mantido para compatibilidade
- typescript-eslint parser é automático para .ts/.tsx
- Next.js ESLint config é incluído automaticamente

---

**Versão**: 1.0  
**Atualizado**: 2024  
**Next.js**: 16.2.12
