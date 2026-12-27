<p align="center">
  <img src="./assets/logo-readme.svg" alt="LTD Hub Mobile" width="960" />
</p>

<h1 align="center">LTD Hub Mobile</h1>

<p align="center">
  Aplicativo mobile do ecossistema <strong>LTD</strong> para operação analítica, gestão acadêmica e administração em mobilidade.<br/>
  Construído com <code>Expo</code> · <code>React Native</code> · <code>TypeScript</code> · <code>Supabase</code> · <code>EAS Build</code>.
</p>

<p align="center">
  <img alt="Expo" src="https://img.shields.io/badge/Expo-52.0.0-7c3aed?style=for-the-badge&logo=expo&logoColor=white"/>
  <img alt="React Native" src="https://img.shields.io/badge/React_Native-0.76.9-4c1d95?style=for-the-badge&logo=react&logoColor=white"/>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-1e1535?style=for-the-badge&logo=typescript&logoColor=white"/>
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-2.47-0f0a1e?style=for-the-badge&logo=supabase&logoColor=3DDC84"/>
  <img alt="Android" src="https://img.shields.io/badge/Android-APK%20%2F%20AAB-3DDC84?style=for-the-badge&logo=android&logoColor=white"/>
  <img alt="iOS" src="https://img.shields.io/badge/iOS-IPA-7c3aed?style=for-the-badge&logo=apple&logoColor=white"/>
  <img alt="EAS" src="https://img.shields.io/badge/EAS_Build-cloud-4c1d95?style=for-the-badge&logo=expo&logoColor=white"/>
</p>

<p align="center">
  <a href="#visão-geral">Visão Geral</a> ·
  <a href="#para-que-serve">Para que Serve</a> ·
  <a href="#estado-real-do-projeto">Estado Real</a> ·
  <a href="#perfis-e-módulos">Perfis e Módulos</a> ·
  <a href="#tecnologias-utilizadas">Tecnologias</a> ·
  <a href="#arquitetura">Arquitetura</a> ·
  <a href="#estrutura-de-pastas">Estrutura</a> ·
  <a href="#requisitos">Requisitos</a> ·
  <a href="#instalação-e-execução">Instalação</a> ·
  <a href="#variáveis-de-ambiente">Ambiente</a> ·
  <a href="#scripts-disponíveis">Scripts</a> ·
  <a href="#build-android">Build Android</a> ·
  <a href="#build-ios">Build iOS</a> ·
  <a href="#eas-build-e-distribuição">EAS Build</a> ·
  <a href="#fluxo-de-dados">Fluxo de Dados</a> ·
  <a href="#entidades-e-contratos-typescript">Entidades</a> ·
  <a href="#tema-visual">Tema Visual</a> ·
  <a href="#notas-de-atualização">Notas de Atualização</a> ·
  <a href="#segurança-e-limitações">Segurança</a> ·
  <a href="#troubleshooting">Troubleshooting</a> ·
  <a href="#roadmap">Roadmap</a>
</p>

---

## Visão Geral

O **LTD Hub Mobile** é o aplicativo mobile do laboratório/ecossistema LTD, desenvolvido com **Expo 52** e **React Native 0.76**, distribuível para **Android** (APK/AAB) e **iOS** (IPA) via **EAS Build**.

O app organiza a experiência em três áreas funcionais completamente independentes, cada uma com autenticação, navegação e módulos próprios:

- **Dashboard** — para usuários de negócio acompanharem métricas, planos, notificações e interagirem com o assistente de IA.
- **Área do Aluno** — para acompanhar projetos, analytics pessoais, repositórios GitHub e perfil individual.
- **Painel Administrativo** — para operação interna com módulos de clientes, alunos, equipes, projetos, blog, feedback, tarefas, logs e chat IA.

A identidade visual é dark-first com paleta violeta (`#7c3aed`), construída com componentes nativos React Native, gradientes Expo e tipagem TypeScript em todo o código.

---

## Para Que Serve

O LTD Hub Mobile foi construído para centralizar a operação mobile do ecossistema LTD:

- **Usuários de negócio** — consultar indicadores analíticos, planos de negócio e notificações a qualquer momento via smartphone.
- **Alunos** — acompanhar projetos, acessar repositórios da organização no GitHub e visualizar analytics individuais.
- **Administradores** — operar módulos completos de gestão em campo, sem dependência de desktop.
- **Integração com IA** — consumir o endpoint de chat IA diretamente do dispositivo móvel.
- **Autenticação segmentada** — diferentes perfis com regras de acesso distintas em uma única aplicação.

---

## Estado Real do Projeto

### O que está implementado

| Área | Funcionalidade | Status |
|---|---|---|
| Autenticação | Login multiacesso por perfil (dashboard/alunos/admin) | Implementado |
| Dashboard | Home, analytics, chat IA, planos, notificações, perfil | Implementado |
| Área Alunos | Home, projetos, repositórios GitHub, analytics, perfil | Implementado |
| Admin | Home, clientes, equipes, projetos, analytics, blog, feedback, chat IA, logs | Implementado |
| Navegação | Expo Router com grupos de rota isolados por perfil | Implementado |
| Persistência | AsyncStorage (alunos) + Supabase Auth (dashboard/admin) | Implementado |
| UI Components | Header, DrawerMenu, DrawerItem, StatCard, Badge, EmptyState, LoadingScreen | Implementado |
| Tema Visual | Sistema de cores, espaçamentos, bordas, fontes e sombras centralizado | Implementado |
| Tipos TypeScript | Contratos de todas as entidades do domínio | Implementado |
| EAS Build | Profiles development, preview (APK) e production configurados | Implementado |

### O que este repositório **não inclui**

- Backend Node.js ou rotas REST implementadas localmente;
- migrations e schema do banco de dados Supabase;
- funções server-side do chat IA;
- infraestrutura de deploy da API REST consumida;
- suíte de testes automatizados.

O app consome serviços externos configurados por variáveis de ambiente — Supabase, API REST própria e GitHub API.

---

## Perfis e Módulos

### Perfil 1 — Dashboard

Voltado ao usuário analítico/negócio. Autenticado via **Supabase Auth** com e-mail e senha.

| Rota | Módulo | Descrição |
|---|---|---|
| `/(dashboard)/` | Home | Cards de estatísticas, atalhos rápidos e resumo operacional |
| `/(dashboard)/analytics` | Analytics | Visualização de indicadores e tendências |
| `/(dashboard)/ai-chat` | Chat IA | Interface de conversa com assistente de IA via endpoint REST |
| `/(dashboard)/planos` | Planos | Listagem e detalhes de planos de negócio |
| `/(dashboard)/perfil` | Perfil | Dados do usuário, logout e configurações de sessão |

Notificações estão integradas à home com suporte a tipos `info`, `success`, `warning` e `error`.

### Perfil 2 — Alunos

Voltado ao aluno individual. Autenticado via **e-mail + API Key** validados na API externa.

| Rota | Módulo | Descrição |
|---|---|---|
| `/(alunos)/` | Home | Resumo individual com projetos e status |
| `/(alunos)/projetos` | Projetos | Lista de projetos do aluno com status e equipe |
| `/(alunos)/repositorios` | Repositórios | Repositórios públicos da organização `ltd-estacio` via GitHub API |
| `/(alunos)/analytics` | Analytics | Indicadores de performance pessoal |
| `/(alunos)/perfil` | Perfil | Dados do aluno, equipe e logout |

Sessão persistida localmente via `AsyncStorage` através do `StorageService`.

### Perfil 3 — Admin

Voltado à operação administrativa completa. Autenticado via **Supabase Auth** com validação adicional de role `admin`.

| Rota | Módulo | Descrição |
|---|---|---|
| `/(admin)/` | Home | Dashboard administrativo com `AdminStats` completo |
| `/(admin)/clientes` | Clientes | CRUD de clientes com status ativo/inativo |
| `/(admin)/equipes` | Equipes | Listagem de equipes com contagem de membros e projetos |
| `/(admin)/projetos` | Projetos | Visão geral de todos os projetos e seus status |
| `/(admin)/analytics` | Analytics | Métricas globais do ecossistema |
| `/(admin)/blog` | Blog | Gestão de posts com status draft/published |
| `/(admin)/feedback` | Feedback | Visualização de feedbacks com rating |
| `/(admin)/chat-ia` | Chat IA | Assistente de IA para uso administrativo |
| `/(admin)/logs` | Logs | Histórico de atividades e ações do sistema |

Módulos de tarefas (`tasks`) e mensagens de contato (`contact`) estão tipados e preparados para integração.

---

## Tecnologias Utilizadas

### Base da Aplicação

| Tecnologia | Versão | Papel |
|---|---|---|
| `Expo` | ~52.0.0 | SDK mobile multiplataforma e toolchain |
| `React` | 18.3.1 | Biblioteca de interface |
| `React Native` | 0.76.9 | Runtime mobile nativo (Android e iOS) |
| `TypeScript` | ^5.3.0 | Tipagem estática em todo o projeto |
| `Expo Router` | ~4.0.0 | Roteamento baseado em sistema de arquivos |

### Interface e Experiência

| Tecnologia | Versão | Papel |
|---|---|---|
| `expo-linear-gradient` | ~14.0.0 | Gradientes nos cards e fundos |
| `expo-blur` | ~14.0.0 | Efeito blur em overlays e modais |
| `expo-haptics` | ~14.0.0 | Feedback tátil em interações |
| `expo-font` | ~13.0.0 | Carregamento de fontes customizadas |
| `expo-status-bar` | ~2.0.0 | Controle da barra de status nativa |
| `@expo/vector-icons` | ~14.0.4 | Biblioteca de ícones vetoriais |
| `react-native-safe-area-context` | 4.12.0 | Respeito às áreas seguras do dispositivo |
| `react-native-screens` | ~4.4.0 | Otimização nativa de navegação |
| `react-native-gesture-handler` | ~2.20.0 | Gestos nativos e swipe |
| `react-native-reanimated` | ~3.16.0 | Animações performáticas nativas |
| `react-native-svg` | 15.8.0 | Renderização de SVG em componentes |

### Dados, Autenticação e Persistência

| Tecnologia | Versão | Papel |
|---|---|---|
| `@supabase/supabase-js` | ^2.47.0 | Autenticação e client do banco Supabase |
| `@react-native-async-storage/async-storage` | 1.23.1 | Persistência local assíncrona (sessão alunos) |
| `expo-secure-store` | ~14.0.0 | Armazenamento seguro de tokens e segredos |
| `expo-splash-screen` | ~0.29.0 | Controle da splash screen nativa |
| `react-native-url-polyfill` | ^2.0.0 | Polyfill de URL para compatibilidade Supabase |

### Integrações Externas

| Serviço | Uso real no código |
|---|---|
| **Supabase Auth** | Autenticação de usuários `dashboard` e `admin` via `supabase.auth` |
| **API REST própria** | Dados de dashboard, planos, alunos, clientes, projetos e chat IA |
| **GitHub API** | Listagem de repositórios da organização `ltd-estacio` |

### Build e Distribuição

| Tecnologia | Papel |
|---|---|
| `EAS Build` | Build cloud para Android (APK/AAB) e iOS (IPA) |
| `EAS Submit` | Submissão automática para Play Store e App Store |
| `eas.json` | Profiles: `development`, `preview`, `production` |
| `expo-constants` | Acesso a metadados do app em runtime |
| `expo-linking` | Deep linking e esquema de URL `ltd-hub://` |

---

## Arquitetura

### Visão geral das camadas

```
┌─────────────────────────────────────────────────────────────────┐
│                         EXPO ROUTER                              │
│  app/                                                            │
│  ├── _layout.tsx       ← root layout + AuthContext Provider      │
│  ├── index.tsx         ← splash/redirect inicial                 │
│  ├── login.tsx         ← seleção de perfil + autenticação        │
│  ├── (dashboard)/      ← rotas do perfil dashboard               │
│  ├── (alunos)/         ← rotas do perfil alunos                  │
│  └── (admin)/          ← rotas do perfil admin                   │
└──────────────────────────────┬──────────────────────────────────┘
                               │  hooks + contexts
┌──────────────────────────────▼──────────────────────────────────┐
│                       CAMADA DE ESTADO                           │
│  src/contexts/AuthContext.tsx  ← estado global de autenticação   │
│  src/hooks/useAuth.ts          ← hook de autenticação            │
│  src/hooks/useSupabase.ts      ← hook do client Supabase         │
└──────────────────────────────┬──────────────────────────────────┘
                               │  service calls
┌──────────────────────────────▼──────────────────────────────────┐
│                       CAMADA DE SERVIÇOS                         │
│  src/services/api.service.ts     ← chamadas REST + GitHub API    │
│  src/services/supabase.ts        ← bootstrap do client Supabase  │
│  src/services/storage.service.ts ← AsyncStorage dos alunos       │
└──────────────────────────────┬──────────────────────────────────┘
                               │  HTTP / SDK
┌──────────────────────────────▼──────────────────────────────────┐
│                      SERVIÇOS EXTERNOS                           │
│  Supabase (Auth + Database)                                      │
│  API REST própria (LTD Backend)                                  │
│  GitHub API (repositórios org ltd-estacio)                       │
└─────────────────────────────────────────────────────────────────┘
```

### Decisões arquiteturais

| Decisão | Implementação |
|---|---|
| Roteamento | `expo-router` com grupos de rota por perfil |
| Sessão dashboard/admin | `supabase.auth.getSession()` com token JWT |
| Sessão alunos | `StorageService` via `AsyncStorage` (desacoplada do Supabase) |
| Camada de API | `ApiService` centralizada em `api.service.ts` |
| Header `x-api-key` | Injetado automaticamente pela `ApiService` quando necessário |
| Tema visual | `src/constants/theme.ts` como fonte única de estilos |
| Contratos de domínio | `src/types/index.ts` como fonte única de tipos |
| Componentes UI | `src/components/ui/` com peças reutilizáveis independentes de perfil |
| Navegação lateral | `DrawerMenu` customizado por perfil de usuário |

### Fluxo de autenticação

```
Tela Login
    │
    ├── Perfil Dashboard → supabase.auth.signInWithPassword()
    │       └── sucesso → redirect /(dashboard)/
    │
    ├── Perfil Admin → supabase.auth.signInWithPassword()
    │       └── validação role 'admin' → redirect /(admin)/
    │
    └── Perfil Alunos → POST /api/auth/student { email, api_key }
            └── sucesso → StorageService.save() → redirect /(alunos)/
```

---

## Estrutura de Pastas

```text
mobile/
├── app/
│   ├── _layout.tsx                  ← root layout, providers globais
│   ├── index.tsx                    ← tela inicial (splash/redirect)
│   ├── login.tsx                    ← login multiacesso por perfil
│   ├── (dashboard)/
│   │   ├── _layout.tsx              ← layout do grupo dashboard
│   │   ├── index.tsx                ← home do dashboard
│   │   ├── analytics.tsx            ← analytics de negócio
│   │   ├── ai-chat.tsx              ← chat com IA
│   │   ├── planos.tsx               ← planos de negócio
│   │   └── perfil.tsx               ← perfil e logout
│   ├── (alunos)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx                ← home do aluno
│   │   ├── projetos.tsx             ← projetos do aluno
│   │   ├── repositorios.tsx         ← repositórios GitHub
│   │   ├── analytics.tsx
│   │   └── perfil.tsx
│   └── (admin)/
│       ├── _layout.tsx
│       ├── index.tsx                ← dashboard administrativo
│       ├── clientes.tsx
│       ├── equipes.tsx
│       ├── projetos.tsx
│       ├── analytics.tsx
│       ├── blog.tsx
│       ├── feedback.tsx
│       ├── chat-ia.tsx
│       └── logs.tsx
├── assets/
│   ├── icon.png                     ← ícone do app (1024×1024)
│   └── logo-readme.svg              ← logotipo da documentação
├── src/
│   ├── components/
│   │   ├── navigation/
│   │   │   ├── DrawerMenu.tsx       ← menu lateral por perfil
│   │   │   ├── DrawerItem.tsx       ← item individual do drawer
│   │   │   └── Header.tsx           ← header reutilizável
│   │   └── ui/
│   │       ├── StatCard.tsx         ← card de estatística
│   │       ├── Badge.tsx            ← badge de status/tipo
│   │       ├── EmptyState.tsx       ← estado vazio de listas
│   │       └── LoadingScreen.tsx    ← tela de carregamento
│   ├── constants/
│   │   └── theme.ts                 ← cores, espaçamentos, fontes, sombras
│   ├── contexts/
│   │   └── AuthContext.tsx          ← estado global de autenticação
│   ├── hooks/
│   │   ├── useAuth.ts               ← hook de autenticação
│   │   └── useSupabase.ts           ← hook do client Supabase
│   ├── services/
│   │   ├── api.service.ts           ← integração REST e GitHub API
│   │   ├── supabase.ts              ← bootstrap do Supabase client
│   │   └── storage.service.ts       ← persistência local (alunos)
│   └── types/
│       └── index.ts                 ← contratos TypeScript do domínio
├── .env.example                     ← template de variáveis de ambiente
├── app.json                         ← configuração Expo (bundle ID, version)
├── eas.json                         ← profiles de build EAS
├── babel.config.js
├── metro.config.js
├── package.json
└── tsconfig.json
```

---

## Requisitos

### Obrigatórios para desenvolvimento

- `Node.js` 18 ou superior;
- `npm` (incluso no Node.js);
- `Expo CLI` — não requer instalação global (`npx expo` é suficiente);
- `git`.

### Obrigatórios para build Android nativo

- `Android Studio` com SDK instalado;
- variável de ambiente `ANDROID_HOME` configurada;
- Java 17 (JDK incluso no Android Studio);
- emulador Android ou dispositivo físico com USB debugging ativo.

### Obrigatórios para build iOS nativo

- macOS com `Xcode 15+`;
- `CocoaPods` (`sudo gem install cocoapods`);
- simulador iOS ou dispositivo Apple com conta de desenvolvedor.

### Para EAS Build (build cloud)

- conta Expo (`expo.dev`);
- EAS CLI: `npm install -g eas-cli`;
- projeto vinculado: `eas init` já executado (projectId presente no `app.json`).

### Recomendados

| Recurso | Recomendação |
|---|---|
| RAM | 8 GB+ para rodar emuladores com fluidez |
| Armazenamento | SSD + 20 GB livres para Android Studio e emuladores |
| Node.js | 20 LTS para melhor compatibilidade |
| Expo Go | Para testes rápidos sem build nativo (limitado a APIs Expo) |

---

## Instalação e Execução

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env` com os valores reais:

```env
EXPO_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon-publica
EXPO_PUBLIC_API_URL=https://sua-api.exemplo.com
```

### 3. Iniciar o servidor de desenvolvimento

```bash
npm run start
```

### 4. Abrir no dispositivo ou emulador

No terminal do Expo Metro Bundler, pressione:

```
a  → Android (emulador Android Studio ou dispositivo USB)
i  → iOS (simulador Xcode — somente macOS)
w  → Web browser (para inspeção rápida)
r  → Recarregar o app
m  → Abrir menu do desenvolvedor
```

### Execução direta por plataforma

```bash
# Android
npm run android

# iOS (somente macOS)
npm run ios

# Web
npm run web
```

---

## Variáveis de Ambiente

O app usa o prefixo `EXPO_PUBLIC_` para expor variáveis ao bundle JavaScript de forma segura.

```env
# URL do projeto Supabase
EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co

# Chave pública anon do Supabase (não é segredo — pode ser exposta no cliente)
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# URL base da API REST própria do LTD
EXPO_PUBLIC_API_URL=https://api.ltdhub.com
```

### Descrição detalhada

| Variável | Obrigatória | Descrição |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Sim | URL do projeto Supabase usado na autenticação |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Sim | Chave anônima pública para inicializar o client Supabase |
| `EXPO_PUBLIC_API_URL` | Sim | Base URL da API REST consumida pelos módulos mobile |

> **Atenção:** variáveis com prefixo `EXPO_PUBLIC_` ficam embutidas no bundle e são visíveis no cliente. Nunca coloque service keys, secrets ou tokens privilegiados com esse prefixo.

### Separação de ambientes (recomendado)

```bash
# Desenvolvimento local
cp .env.example .env

# Staging
cp .env.example .env.staging

# Produção — usar secrets do EAS, não arquivo local
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "https://..."
```

---

## Scripts Disponíveis

| Script | Comando | Descrição |
|---|---|---|
| Desenvolvimento | `npm run start` | Inicia o Metro Bundler com hot-reload |
| Android | `npm run android` | Compila e instala no emulador/dispositivo Android |
| iOS | `npm run ios` | Compila e abre no simulador iOS (somente macOS) |
| Web | `npm run web` | Abre no browser para inspeção rápida |

### Comandos Expo CLI úteis

```bash
# Limpar cache do Metro Bundler
npx expo start --clear

# Verificar dependências Expo
npx expo-doctor

# Instalar dependência compatível com a versão do Expo
npx expo install <pacote>

# Verificar versões compatíveis
npx expo install --check
```

---

## Build Android

### Opção 1 — Build local com Android Studio

**Pré-requisitos:**

```bash
# Verificar ANDROID_HOME
echo $ANDROID_HOME           # Linux/macOS
echo %ANDROID_HOME%          # Windows

# Verificar Java
java -version  # deve ser 17+
```

**Executar build:**

```bash
# Gerar build debug local
npm run android

# Gerar APK debug manualmente
npx expo run:android --variant debug

# Gerar APK release manualmente
npx expo run:android --variant release
```

### Opção 2 — APK via EAS Build (recomendado)

```bash
# Instalar EAS CLI
npm install -g eas-cli

# Login na conta Expo
eas login

# Build APK (preview) — gera arquivo .apk para distribuição interna
eas build --platform android --profile preview

# Build AAB (production) — para Google Play Store
eas build --platform android --profile production
```

### Configuração do `eas.json` atual

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "distribution": "store"
    }
  }
}
```

### Identificadores Android

```json
"android": {
  "package": "br.com.ltd.hub",
  "adaptiveIcon": {
    "backgroundColor": "#0f0a1e"
  }
}
```

### Instalar APK no dispositivo

```bash
# Via ADB
adb install NexaBrain-preview.apk

# Verificar dispositivos conectados
adb devices
```

---

## Build iOS

### Pré-requisitos

```bash
# Verificar Xcode
xcode-select --version
xcrun simctl list  # listar simuladores

# Instalar CocoaPods
sudo gem install cocoapods
pod --version
```

### Build local

```bash
# Gerar build iOS no simulador
npm run ios

# Especificar simulador
npx expo run:ios --simulator "iPhone 15 Pro"
```

### Build via EAS

```bash
# Build IPA para distribuição interna (TestFlight)
eas build --platform ios --profile preview

# Build para App Store
eas build --platform ios --profile production
```

### Bundle Identifier iOS

```json
"ios": {
  "bundleIdentifier": "br.com.ltd.hub",
  "supportsTablet": true
}
```

---

## EAS Build e Distribuição

O projeto está configurado com **Expo Application Services (EAS)** para builds cloud reproduzíveis.

### Configuração do projeto

```json
"extra": {
  "eas": {
    "projectId": "514b077f-e282-4424-acf0-ddca8c6d12fe"
  }
},
"owner": "estevam5s"
```

### Ciclo completo de build e submit

```bash
# 1. Login EAS
eas login

# 2. Build Android APK para testes
eas build --platform android --profile preview

# 3. Build iOS para TestFlight
eas build --platform ios --profile preview

# 4. Build ambas as plataformas para produção
eas build --platform all --profile production

# 5. Submit para Play Store
eas submit --platform android

# 6. Submit para App Store
eas submit --platform ios
```

### Secrets do EAS (variáveis de produção)

```bash
# Criar secret de projeto
eas secret:create --scope project \
  --name EXPO_PUBLIC_SUPABASE_URL \
  --value "https://seu-projeto.supabase.co"

# Listar secrets do projeto
eas secret:list

# Remover secret
eas secret:delete --name EXPO_PUBLIC_SUPABASE_URL
```

### Verificar status de builds

```bash
eas build:list
eas build:view <build-id>
```

---

## Fluxo de Dados

```
1. App inicializa
        ↓
2. _layout.tsx carrega AuthContext + tenta recuperar sessão
   ├── supabase.auth.getSession() → perfis dashboard/admin
   └── StorageService.getStudent() → perfil alunos
        ↓
3. index.tsx redireciona baseado no estado:
   ├── sem sessão       → /login
   ├── role 'dashboard' → /(dashboard)/
   ├── role 'admin'     → /(admin)/
   └── role 'alunos'    → /(alunos)/
        ↓
4. Telas consultam ApiService
   ├── headers: { Authorization: Bearer <jwt>, x-api-key: <key> }
   └── endpoints: GET /dashboard/stats, /students, /projects, /plans...
        ↓
5. Dados preenchem StatCards, listas, gráficos e módulos
```

### ApiService — endpoints consumidos

| Módulo | Endpoint | Perfil |
|---|---|---|
| Dashboard stats | `GET /dashboard/stats` | dashboard |
| Planos | `GET /plans` | dashboard |
| Notificações | `GET /notifications` | dashboard |
| Chat IA | `POST /ai/chat` | dashboard, admin |
| Perfil aluno | `GET /students/me` | alunos |
| Projetos do aluno | `GET /students/:id/projects` | alunos |
| Repositórios | `GET https://api.github.com/orgs/ltd-estacio/repos` | alunos |
| Stats admin | `GET /admin/stats` | admin |
| Clientes | `GET /admin/clients` | admin |
| Equipes | `GET /admin/teams` | admin |
| Projetos (admin) | `GET /admin/projects` | admin |
| Blog | `GET /admin/blog` | admin |
| Feedback | `GET /admin/feedback` | admin |
| Logs | `GET /admin/logs` | admin |

---

## Entidades e Contratos TypeScript

Todos os contratos de domínio estão em `src/types/index.ts`:

### Autenticação e Perfis

```typescript
type UserRole = 'dashboard' | 'alunos' | 'admin'

interface UserProfile {
  id: string; email: string; name: string;
  role: UserRole; avatar_url?: string; created_at: string;
}

interface StudentProfile {
  id: string; name: string; email: string; api_key: string;
  github_username?: string; team_id?: string; team_name?: string;
  status: 'active' | 'inactive' | 'pending'; created_at: string;
}
```

### Entidades de Negócio

| Interface | Campos principais |
|---|---|
| `Project` | id, name, description, status (`pending`/`in_progress`/`completed`/`rejected`), student_id, github_url |
| `BusinessPlan` | id, name, description, status (`draft`/`active`/`archived`), user_id |
| `Client` | id, name, email, company, status (`active`/`inactive`) |
| `Team` | id, name, description, member_count, project_count |
| `Task` | id, title, status (`todo`/`in_progress`/`done`), priority (`low`/`medium`/`high`), due_date |
| `BlogPost` | id, title, content, status (`draft`/`published`), author_id |
| `FeedbackItem` | id, user_name, message, rating |
| `Notification` | id, title, message, type (`info`/`success`/`warning`/`error`), read |
| `ContactMessage` | id, name, email, subject, message, read |
| `ActivityLog` | id, action, user_name, resource, created_at |
| `GitHubRepo` | id, name, description, html_url, stargazers_count, forks_count, language |
| `ChatMessage` | id, role (`user`/`assistant`), content, timestamp |

### Estatísticas

```typescript
interface DashboardStats {
  total_plans: number; total_analyses: number;
  churn_rate: number; break_even_months: number;
}

interface AdminStats {
  total_users: number; total_students: number; total_projects: number;
  total_teams: number; total_plans: number; total_feedback: number;
  unread_messages: number; active_clients: number;
}
```

---

## Tema Visual

O sistema de design está centralizado em `src/constants/theme.ts`:

### Paleta de Cores

| Token | Valor | Uso |
|---|---|---|
| `background` | `#0f0a1e` | Fundo global do app |
| `surface` | `#1a1033` | Superfície de cards e painéis |
| `card` | `#1e1535` | Fundo de cards individuais |
| `primary` | `#7c3aed` | Cor de destaque primária (violeta) |
| `primaryLight` | `#a78bfa` | Variação clara do primário |
| `primaryDark` | `#6d28d9` | Variação escura do primário |
| `success` | `#22c55e` | Indicadores positivos |
| `warning` | `#f59e0b` | Alertas e avisos |
| `error` | `#ef4444` | Erros e estados críticos |
| `info` | `#3b82f6` | Informações neutras |
| `textPrimary` | `#ffffff` | Texto principal |
| `textSecondary` | `#a1a1aa` | Texto secundário |
| `textMuted` | `#52525b` | Texto desabilitado |

### Sistema de Espaçamento

```typescript
Spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 }
```

### BorderRadius

```typescript
BorderRadius = { sm: 6, md: 10, lg: 16, xl: 24, full: 9999 }
```

### Sombras com glow violeta

```typescript
Shadow.md = {
  shadowColor: '#7c3aed',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.2,
  shadowRadius: 8,
  elevation: 4
}
```

---

## Notas de Atualização

### Versão 1.0.0 — Lançamento inicial (2024)

**App mobile:**

- primeira versão funcional do LTD Hub Mobile;
- autenticação multiacesso implementada com Supabase Auth e API Key;
- três perfis de usuário isolados: `dashboard`, `alunos`, `admin`;
- navegação completa com Expo Router e grupos de rota separados;
- todos os módulos principais implementados e integrados;
- sistema de tema visual centralizado com paleta violeta dark-first;
- contratos TypeScript completos para todas as entidades do domínio;
- integração com GitHub API para listagem de repositórios;
- EAS Build configurado para `development`, `preview` (APK) e `production`;
- `app.json` com `bundle identifier` e `slug` configurados;
- `scheme` `ltd-hub://` para deep linking;
- ícone e splash screen configurados com cor de fundo `#0f0a1e`.

**Configurações de build:**

| Profile | Plataforma | Tipo | Distribuição |
|---|---|---|---|
| `development` | Android + iOS | Dev client | Internal |
| `preview` | Android | APK | Internal |
| `production` | Android + iOS | AAB / IPA | Store |

**Limitações conhecidas desta versão:**

- sem suíte de testes automatizados;
- sem script de lint exposto no `package.json`;
- sem separação formal de ambientes `dev`/`staging`/`prod` em arquivos `.env`;
- qualidade da experiência depende da disponibilidade da API REST externa e do Supabase;
- módulos de tarefas e mensagens de contato estão tipados mas pendentes de telas dedicadas;
- sessão do aluno sem expiração automática implementada;
- chat IA sem histórico persistido entre sessões.

---

## Segurança e Limitações

### Modelo de autenticação

| Perfil | Método | Armazenamento de sessão |
|---|---|---|
| `dashboard` | Supabase Auth (e-mail + senha) | `expo-secure-store` via Supabase |
| `admin` | Supabase Auth + validação de role | `expo-secure-store` via Supabase |
| `alunos` | e-mail + API Key (endpoint externo) | `AsyncStorage` via `StorageService` |

### Pontos de atenção

| Ponto | Situação | Impacto |
|---|---|---|
| `EXPO_PUBLIC_*` expostos no bundle | Por design do Expo | Baixo — use apenas chaves anon/públicas |
| Sessão aluno em AsyncStorage | Sem criptografia dedicada | Médio — use `expo-secure-store` em v2 |
| Sem renovação automática de sessão aluno | Pendente | Médio — aluno pode ficar com sessão expirada |
| `webSecurity` no WebView (se usado) | Não configurado explicitamente | Baixo — sem WebView no código atual |
| API Key no header `x-api-key` | Transmitida por HTTPS | Adequado — depende do backend rotacionar chaves |

### Boas práticas implementadas

- admin passa por checagem adicional de `role` no Supabase;
- acesso às rotas é guardado pelo `AuthContext`;
- API Key é injetada pela `ApiService`, não hardcoded nas telas;
- segredos de produção gerenciados via `eas secret` e não em arquivos de ambiente versionados.

---

## Troubleshooting

### Metro Bundler não inicia

```bash
# Limpar cache completo
npx expo start --clear

# Limpar watchman (macOS/Linux)
watchman watch-del-all

# Verificar versão do Node.js
node --version  # deve ser >= 18
```

### Módulo não encontrado após `npm install`

```bash
# Reinstalar módulos
rm -rf node_modules
npm install

# Verificar compatibilidade das versões
npx expo-doctor
npx expo install --check
```

### Android — emulador não detectado

```bash
# Verificar ANDROID_HOME
echo $ANDROID_HOME

# Listar dispositivos conectados
adb devices

# Iniciar emulador manualmente
emulator -avd Pixel_7_API_34

# Verificar se ADB está no PATH
which adb
```

### iOS — CocoaPods desatualizado

```bash
# Atualizar CocoaPods
sudo gem install cocoapods

# Reinstalar pods
cd ios && pod install --repo-update && cd ..
```

### Supabase — erro de autenticação

```bash
# Verificar variáveis no .env
cat .env | grep SUPABASE

# Testar URL do Supabase
curl -I https://SEU_PROJETO.supabase.co/rest/v1/

# Verificar se a chave anon é a correta (não a service_role)
```

### API REST — erro de conexão

```bash
# Verificar a URL base
cat .env | grep API_URL

# Testar endpoint manualmente
curl -H "x-api-key: SUA_KEY" https://sua-api.exemplo.com/health
```

### EAS Build falha

```bash
# Verificar login
eas whoami

# Verificar projectId no app.json
cat app.json | grep projectId

# Ver logs do build
eas build:view <build-id>

# Verificar secrets configurados
eas secret:list
```

### App não atualiza com Expo Go

```bash
# Expo Go tem limitações com módulos nativos
# Para pacotes com código nativo, use development build:
eas build --platform android --profile development
```

---

## Roadmap

| Prioridade | Item | Justificativa |
|---|---|---|
| Alta | Adicionar `eslint` + `prettier` ao projeto | Padronizar qualidade de código |
| Alta | Configurar `typecheck` no CI | Detectar erros de tipo antes do build |
| Alta | Migrar sessão de alunos para `expo-secure-store` | Aumentar segurança do armazenamento local |
| Alta | Separar `.env.development`, `.env.staging`, `.env.production` | Evitar uso de credenciais erradas por ambiente |
| Média | Implementar renovação automática de sessão para alunos | Evitar sessões expiradas silenciosamente |
| Média | Adicionar telas de Tarefas e Mensagens de Contato | Completar os módulos já tipados |
| Média | Persistir histórico do chat IA localmente | Melhorar UX no retorno ao chat |
| Média | Adicionar CI/CD com EAS Build automático no merge | Builds automáticos para preview e produção |
| Média | Documentar contratos dos endpoints REST consumidos | Reduzir acoplamento e facilitar mocks para testes |
| Baixa | Adicionar testes unitários com Jest + Testing Library | Cobertura mínima dos serviços e hooks |
| Baixa | Suporte a notificações push (Expo Notifications) | Alertas em tempo real para usuários dashboard |
| Baixa | Internacionalização (i18n) | Suporte a múltiplos idiomas |
| Baixa | Publicação na Google Play Store (produção) | Distribuição oficial para usuários Android |
| Baixa | Publicação na Apple App Store (produção) | Distribuição oficial para usuários iOS |

---

## Arquivos Importantes

| Arquivo | Descrição |
|---|---|
| `app/login.tsx` | Tela de login multiacesso — seleção de perfil e autenticação |
| `app/_layout.tsx` | Root layout — providers globais e redirecionamento inicial |
| `src/contexts/AuthContext.tsx` | Estado global de autenticação e dados do usuário |
| `src/services/api.service.ts` | Integração com endpoints REST e GitHub API |
| `src/services/supabase.ts` | Bootstrap e export do client Supabase |
| `src/services/storage.service.ts` | Persistência local da sessão de alunos |
| `src/constants/theme.ts` | Sistema de design: cores, espaçamentos, fontes e sombras |
| `src/types/index.ts` | Contratos TypeScript de todas as entidades do domínio |
| `app.json` | Configuração do app: nome, bundle ID, versão, splash e plugins |
| `eas.json` | Profiles de build: development, preview (APK) e production |

---

## Documentação Complementar

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [Expo Router](https://expo.github.io/router/)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)
- [EAS Build](https://docs.expo.dev/build/introduction/)
- [EAS Submit](https://docs.expo.dev/submit/introduction/)

---

<p align="center">
  <sub>LTD Hub Mobile — Plataforma mobile do ecossistema LTD.</sub><br/>
  <sub>Android · iOS · Expo 52 · React Native 0.76 · TypeScript · Supabase · EAS Build</sub>
</p>
