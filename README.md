# Hermes

The AI-native CRM for agencies. This is the front end, built from the design system in the project's `design/design.md` and the Figma file *CRM Interface*.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # the same production build Vercel runs
npm run lint
```

## How it is put together

| Folder | What lives there |
| --- | --- |
| `src/styles/tokens.css` | Every colour, spacing and radius token. Each colour is defined once for light and once for dark. |
| `src/styles/components.css` | Styles for buttons, tags, tables, menus and so on. They only use `--crm-*` tokens. |
| `src/lib/theme.tsx` | Light/dark switching. The theme is the `data-theme` attribute on `<html>`. |
| `src/components/` | Shared React pieces: side nav, icons, tags, avatars, empty states. |
| `src/app/(app)/` | Screens that use the app shell (side nav + main panel). Each folder is a URL. |
| `src/lib/data/` | Demo data until a backend exists. |
| `scripts/build-illustrations.mjs` | Converts the empty-state SVGs so they follow the theme. |

### Light and dark mode

Components never use raw colours. They use semantic tokens such as `var(--crm-bg-surface)`. `tokens.css` gives each token a light value and a dark value, and the dark values apply when `<html data-theme="dark">`. A tiny script in `<head>` sets that attribute before the first paint (from your saved choice, or your OS setting), so there is no white flash. People choose Light, Dark or System in Settings → Appearance (arriving in a later stage); until then the app follows the OS setting.

### Deploying

Vercel builds every pull request into its own preview URL, and every merge to `main` goes to production. No configuration is needed: Vercel detects Next.js.
