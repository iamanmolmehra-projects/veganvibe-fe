# VeganVibe 🌿

Discover hidden vegan options anywhere — even in restaurants without a vegan label. AI-powered menu scanning, community-verified dishes, and quick decision-making when dining with friends.

## Tech Stack

- **Framework:** [Expo](https://expo.dev) (SDK 56) with [Expo Router](https://docs.expo.dev/router/introduction/) (file-based routing)
- **Language:** TypeScript (strict mode)
- **UI:** React Native 0.85 + React 19
- **Animations:** React Native Reanimated 4
- **Images:** expo-image
- **Icons:** @expo/vector-icons (MaterialIcons, AntDesign)
- **Navigation:** expo-router with NativeTabs

## Getting Started

```bash
# Install dependencies
npm install

# Start the dev server
npx expo start
```

Then open on:
- **iOS Simulator:** Press `i`
- **Android Emulator:** Press `a`
- **Web:** Press `w`
- **Physical device:** Scan QR with Expo Go

## Project Structure

```
src/
├── app/              → Expo Router entry points (layout + screens)
├── components/       → Reusable UI components (buttons, inputs, tabs)
├── config/           → Environment config (API URLs, feature flags, keys)
├── constants/        → Design system tokens
│   ├── colors.ts     → M3 light + dark color palette
│   ├── typography.ts → Type scale (display → label)
│   ├── spacing.ts    → Spacing, layout, border radius
│   └── shadows.ts    → Platform-aware elevation
├── hooks/            → Shared hooks (useAuth, useOnboarding)
├── lib/              → Core infrastructure
│   ├── api/          → HTTP client (Axios) + endpoint definitions
│   ├── storage/      → Persistent storage abstraction
│   └── integrations/ → Third-party SDKs (Razorpay, analytics)
├── screens/          → Full-page flows
│   ├── auth/         → Login, Sign Up (Step 1 & 2)
│   └── onboarding/   → 3-slide onboarding carousel
├── types/            → Shared TypeScript interfaces
└── utils/            → Pure utility functions (validation, formatting)
```

## App Flow

1. **Onboarding** — 3-slide carousel introducing the app (shown once)
2. **Authentication** — Login or Sign Up (2-step registration)
3. **Home** — Main app with tab navigation

## Design System

The app uses Material Design 3 color tokens with a nature-inspired green palette:

- **Primary:** `#154212` (deep forest green)
- **Primary Container:** `#2d5a27`
- **Surface:** `#fbf9f8` (warm off-white)
- **Full light + dark mode** support via `constants/colors.ts`

Typography follows M3 type scale with Plus Jakarta Sans (headlines) and Be Vietnam Pro (body) on web, system fonts on native.

## Scripts

```bash
npx expo start          # Start dev server
npx expo start --ios    # iOS simulator
npx expo start --android # Android emulator
npx expo start --web    # Web browser
npx expo lint           # Run ESLint
```

## Future Integrations (Scaffolded)

- **Axios API client** — `src/lib/api/` (uncomment after installing axios)
- **Razorpay payments** — `src/lib/integrations/razorpay.ts`
- **Analytics** — `src/lib/integrations/analytics.ts`
- **Persistent storage** — `src/lib/storage/` (swap for MMKV/AsyncStorage)

## License

See [LICENSE](./LICENSE) for details.
