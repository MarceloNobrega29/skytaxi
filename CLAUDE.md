# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npx expo start          # inicia o Metro Bundler (abre QR code para Expo Go)
npx expo start --android
npx expo start --ios
npx expo start --web
```

Não há testes automatizados nem linter configurado no projeto.

## Architecture

**SkyTaxi** é um app React Native (Expo SDK 54) para gestão de táxi aéreo. Toda a persistência é local via `expo-sqlite` com API síncrona (`execSync` / `runSync` / `getAllSync` / `getFirstSync`) — não há backend.

### Camadas

```
App.js                     → bootstrap: initDatabase → seedDatabase → render
src/database/database.js   → abre o DB, cria tabelas, seed inicial, resetDatabase()
src/database/dao/          → um arquivo por entidade, funções síncronas puras
src/context/AppContext.js  → único estado global: refreshKey (dispara recarregamento de listas)
src/navigation/AppNavigator.js → BottomTab com 5 stacks (Equipe, Frota, Voos, Clientes, Mais)
src/screens/               → organizado por domínio (funcionarios, frota, alocacoes, clientes, servicos, relatorios)
src/components/            → componentes reutilizáveis: Card, Badge, Button, Input, ConfirmDialog, EmptyState, LoadingSpinner
src/theme/colors.js        → tokens de design: colors, spacing, radius, typography
src/utils/                 → cpfValidator.js, formatters.js (date-fns + ptBR)
```

### Modelo de dados (SQLite)

- `funcionario` → especializado em `piloto` e `administrativo` (herança por tabelas separadas, `tipo` CHECK na tabela-pai)
- `piloto` → auto-referência `coordenador_matricula` (hierarquia de pilotos)
- `carteira` → 1:1 com `piloto`
- `cliente` → tem `dependente` (entidade fraca, cascade delete)
- `hangar` → contém `aviao`
- `alocacao` → liga cliente + avião + atendente (administrativo) + piloto; status: `agendado | concluido | cancelado`
- `alocacao_servico` → N:M entre `alocacao` e `servico`
- Foreign keys **precisam** de `PRAGMA foreign_keys = ON` — já habilitado em `initDatabase()`

### Padrões de tela

Cada domínio segue o padrão **List → Form → Detail**. Ao concluir uma mutação (insert/update/delete), a tela chama `triggerRefresh()` do `AppContext`, o que incrementa `refreshKey` e força o `useEffect` das listas a recarregar do SQLite.

### Formulários

Usam `react-hook-form` + `react-native-mask-input` para CPF/telefone. Datas e horas usam `@react-native-community/datetimepicker`.

### Internacionalização

Todo o app está em português (pt-BR). `date-fns` usa `ptBR` locale. Datas são armazenadas como `YYYY-MM-DD` (ISO) e convertidas via `src/utils/formatters.js`.
