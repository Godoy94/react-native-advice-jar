# Pote de Conselhos — React Native (Expo)

App mobile **"Pote de Conselhos"** feito com **React Native + Expo (SDK 58) + TypeScript**. Tire o **conselho do dia** da [Advice Slip API](https://api.adviceslip.com/) (API pública e sem chave), sorteie outros conselhos, **busque por tema**, acompanhe o **histórico** de sorteios e guarde **conselhos favoritos** no aparelho com AsyncStorage. Funciona em **iOS, Android e Web** (react-native-web), sem backend nem segredos.

<p align="center">
  <img src="docs/screenshot.png" alt="Pote de conselhos com o conselho do dia" width="300" />
</p>

## Funcionalidades

- **Sorteio diário**: um conselho por dia, guardado no aparelho e reaproveitado ao reabrir o app no mesmo dia.
- **Tirar outro conselho**: sorteios extras que também entram no histórico.
- **Busca por tema**: campo de busca (termos em inglês) e temas sugeridos em português (Trabalho, Amor, Vida, Amigos…).
- **Histórico** de todos os sorteios com data e hora, busca, remoção individual e limpeza com confirmação.
- **Favoritos** salvos no AsyncStorage (Zustand `persist`), com busca e remoção.
- **Estados de carregamento, erro com "Tentar novamente" e vazio** (inclusive quando a busca não encontra nada).
- **Visual escuro em tons de verde e laranja**, pensado primeiro para celular, com rótulos de acessibilidade.

> Os conselhos vêm da API em inglês; toda a interface está em português.

## Stack

- Expo SDK 58, React Native 0.89, React 19, TypeScript (strict)
- Expo Router (navegação baseada em arquivos)
- Zustand + `@react-native-async-storage/async-storage`
- react-native-web (execução no navegador)
- Jest (`jest-expo`) + `@testing-library/react-native`
- ESLint (`eslint-config-expo`)
- GitHub Actions (lint, type check, testes e export web) em Node 22

## Estrutura de pastas

```
src/
├── app/          # Rotas (Expo Router): pote, busca, histórico e favoritos
├── components/   # Card de conselho, abas, busca, chips, botões e estados
├── services/     # Cliente HTTP e serviço da Advice Slip API
├── store/        # Conselho do dia, histórico e favoritos no AsyncStorage
├── hooks/        # useAsync, useHydrated
├── utils/        # Datas, histórico, busca e temas sugeridos
├── theme/        # Paleta escura
├── types/        # Tipos do domínio
└── __tests__/    # Testes das telas
```

## Como rodar

Requer Node.js 22 ou superior.

```bash
npm install
npx expo start
```

Depois:

- **Expo Go (celular)**: instale o app **Expo Go**, escaneie o QR code exibido no terminal (celular e computador na mesma rede).
- **Emulador**: pressione `a` (Android) ou `i` (iOS, somente macOS).
- **Navegador**: pressione `w` ou rode `npm run web`.

### Scripts

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Jest (jest-expo + Testing Library)
npm run build:web   # expo export --platform web (gera dist/)
```

## API

- `https://api.adviceslip.com/advice` — conselho aleatório.
- `https://api.adviceslip.com/advice/{id}` — conselho por id.
- `https://api.adviceslip.com/advice/search/{query}` — busca por termo.

## Licença

Projeto de portfólio, uso livre para estudo.
