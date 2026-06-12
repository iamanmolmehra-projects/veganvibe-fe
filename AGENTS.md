# VeganVibe — Agent Guidelines

## Expo Version

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any code.

## Project Conventions

### Architecture

- **Screens** go in `src/screens/<feature>/` — full-page flows (auth, onboarding, home, etc.)
- **Components** go in `src/components/` — reusable UI primitives shared across screens
- **Hooks** go in `src/hooks/` — shared stateful logic
- **Constants** go in `src/constants/` — design tokens only (colors, typography, spacing, shadows)
- **Config** goes in `src/config/` — environment-specific settings (API URLs, feature flags)
- **Lib** goes in `src/lib/` — infrastructure (API client, storage, third-party integrations)
- **Types** go in `src/types/` — shared TypeScript interfaces
- **Utils** go in `src/utils/` — pure stateless helper functions

### Design System

- Always use color tokens from `src/constants/colors.ts` — never hardcode hex values
- Use `Typography` from `src/constants/typography.ts` for text styles
- Use `Spacing`, `Layout`, `Radius` from `src/constants/spacing.ts`
- Use `Shadows` from `src/constants/shadows.ts` for elevation
- The app supports light + dark mode — use the scheme-aware tokens

### Code Style

- Use `@expo/vector-icons` (MaterialIcons, AntDesign) for icons — no emojis in UI
- Use `expo-image` for all image rendering
- Use `react-native-reanimated` for animations
- Prefer named exports over default exports (except for Expo Router screens)
- Use barrel exports (`index.ts`) for folders with 3+ files
- Keep screen files thin — extract complex logic into hooks or utils

### API & Backend

- All HTTP calls go through `src/lib/api/client.ts`
- Endpoint URLs are defined in `src/lib/api/endpoints.ts`
- Auth tokens are managed via `src/lib/storage/`
- Third-party integrations (Razorpay, analytics) live in `src/lib/integrations/`

### State Management

- Local state: `useState` / `useReducer`
- Persistent state: `src/lib/storage/` abstraction
- When the app grows, add Zustand or TanStack Query — not Redux
