# ✈️ SkyTaxi

Sistema de gestão para empresa de táxi aéreo — desenvolvido em **React Native (Expo SDK 51+)**.

> Trabalho acadêmico — UNIESP, Sistemas para Internet, disciplina de Desenvolvimento Mobile.

---

## 📋 Sobre o projeto

O **SkyTaxi** gerencia as operações de uma empresa de táxi aéreo, contemplando:

- **Funcionários** (Pilotos e Administrativos) com generalização/especialização
- **Aeronaves** e **Hangares** com controle de capacidade
- **Clientes** e seus **Dependentes** (entidade fraca)
- **Alocações de Voo** (formulário em 5 passos) com **serviços extras** (N:M)
- **5 consultas gerenciais** obrigatórias na tela de Relatórios
- **Autorrelacionamento** (piloto coordena pilotos)

Banco de dados local em **SQLite** via `expo-sqlite` (API síncrona — SDK 51+).

---

## 🚀 Como rodar

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Expo Go instalado no celular (Android/iOS), OU emulador Android Studio / iOS Simulator

### Passo a passo

```bash
# 1. Entre na pasta do projeto
cd SkyTaxi

# 2. Instale as dependências
npm install

# 3. Rode o projeto
npx expo start

# 4. Escaneie o QR code com o Expo Go
```

> 💡 Se aparecer algum aviso sobre versões de pacotes, rode `npx expo install --fix` para alinhar tudo com a versão do Expo SDK.

---

## 📁 Estrutura

```
SkyTaxi/
├── App.js                          # Entry point
├── app.json                        # Config Expo
├── package.json
├── src/
│   ├── database/
│   │   ├── database.js             # SQLite (initDatabase, seedDatabase)
│   │   └── dao/                    # Data Access Objects
│   ├── screens/
│   │   ├── funcionarios/           # CRUD Funcionários + Carteiras
│   │   ├── frota/                  # Hangares + Aviões
│   │   ├── alocacoes/              # Alocações (form multi-step)
│   │   ├── clientes/               # Clientes + Dependentes
│   │   ├── servicos/               # Catálogo de serviços
│   │   └── relatorios/             # 5 consultas SQL obrigatórias
│   ├── components/                 # Card, Badge, Button, Input, etc
│   ├── navigation/                 # Bottom Tabs + Stacks
│   ├── context/                    # AppContext (refresh global)
│   ├── theme/                      # Cores e espaçamento
│   └── utils/                      # CPF validator, formatters
└── assets/                         # Imagens (vazio — adicione icon.png e splash.png)
```

---

## 🧪 Dados iniciais (seed)

No primeiro `npx expo start`, o banco é populado com:

- **5 serviços extras** (Catering, Bagagem, Transfer, Comissária, Wi-Fi)
- **2 hangares** (Setor A com 5 vagas, Setor B com 3 vagas)

Funcionários, clientes, aviões e alocações ficam por sua conta cadastrar pelo app — fluxo recomendado:

1. Cadastre **clientes** (aba Clientes → +)
2. Cadastre **funcionários** (aba Equipe → +) — pelo menos 1 piloto e 1 administrativo
3. Cadastre **aviões** (aba Frota → + na lista de aviões)
4. Crie **alocações** (aba Voos → +)
5. Veja as **5 consultas** funcionando (aba Mais → Relatórios)

---

## 🗃️ Modelo de Dados

| Entidade           | PK                       | Especial                                |
|--------------------|--------------------------|------------------------------------------|
| `funcionario`      | `matricula`              | Tipo: piloto OR administrativo (gen/esp) |
| `piloto`           | `matricula` (FK)         | Autorrelacionamento via `coordenador_matricula` |
| `administrativo`   | `matricula` (FK)         | `idiomas` armazenado como JSON           |
| `carteira`         | `numero`                 | 1:1 com piloto                           |
| `cliente`          | `cpf`                    |                                          |
| `dependente`       | `id`                     | Entidade fraca de cliente (ON DELETE CASCADE) |
| `hangar`           | `id`                     |                                          |
| `aviao`            | `identificacao`          | FK hangar                                |
| `servico`          | `codigo`                 |                                          |
| `alocacao`         | `id`                     | `status`: agendado / concluido / cancelado |
| `alocacao_servico` | (alocacao_id, codigo)    | N:M                                      |

---

## 🔍 Consultas obrigatórias

Implementadas em `src/screens/relatorios/RelatorioScreen.js`:

- **Q1** — Dados pessoais dos clientes com qtd. de dependentes
- **Q2** — Pilotos e seus coordenadores
- **Q3** — Serviços mais solicitados (ranking)
- **Q4** — Piloto e atendente por alocação
- **Q5** — Hangares com ocupação atual e vagas livres

---

## ⚙️ Stack

| Camada              | Tecnologia                                |
|---------------------|-------------------------------------------|
| Framework           | React Native (Expo SDK 51+)               |
| Banco de Dados      | expo-sqlite (API síncrona)                |
| Navegação           | @react-navigation/native-stack + bottom-tabs |
| Formulários         | useState (validação manual simples)       |
| Máscara CPF         | react-native-mask-input                   |
| Ícones              | @expo/vector-icons (Ionicons)             |
| Datas               | date-fns + @react-native-community/datetimepicker |

---

## 📦 Dependências principais

```json
{
  "expo": "~51.0.28",
  "expo-sqlite": "~14.0.6",
  "react-native": "0.74.5",
  "@react-navigation/native": "^6.1.18",
  "@react-navigation/native-stack": "^6.11.0",
  "@react-navigation/bottom-tabs": "^6.6.1",
  "@react-native-community/datetimepicker": "8.0.1",
  "react-native-mask-input": "^1.2.3",
  "date-fns": "^3.6.0"
}
```

---

## 👥 Equipe

- **Membro 1:** Base, banco de dados e módulo de Funcionários
- **Membro 2:** Frota (Hangares/Aviões) e Alocações
- **Membro 3:** Clientes, Dependentes, Serviços, Relatórios e UX

---

*Trabalho desenvolvido para fins acadêmicos.*
