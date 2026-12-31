# Hermes CRM: handoff for the next agent

This document is for a Claude Code agent picking up this project on the owner's PC. It covers what the project is, the owner's rules, how to run and ship it, what is built, what is left, and the traps already hit. Read it in full before you change anything. Then read `AGENTS.md` (Next.js warning) and `docs/design/design.md` (the design system).

Last updated: 30 Dec 2026, with the Hermes v2 screens (thinking and approvals). `main` was at `4a6a1b6` (PR 5).

---

## 1. What this is

Hermes is an **AI-native CRM for agencies**. This repo is the **front end only**: a Next.js app that matches the Figma design screen by screen, in light and dark mode. There is no backend yet. All data is demo data in `src/lib/data/`, and changes live in React state, so they reset on reload.

- **Repo:** `jayolash/Hermes-AI-native-CRM` on GitHub (the lowercase `jayolash/hermes-ai-native-crm` also resolves). Default branch: `main`.
- **Owner:** GitHub `jayolash`. They are a designer learning how the build works, so explain each step in plain words.
- **Live site:** Vercel project `hermes-ai-native-crm` in the team `john-wick-s-team`. Every merge to `main` deploys to production.

## 2. The owner's rules (follow these strictly)

1. **Match the Figma file exactly.** Layout, copy, colours, icons, logos and data come from Figma. When Figma and `design.md` disagree, Figma wins for visuals, and `design.md` §14 (review pass) wins for behaviour.
2. **Add nothing that isn't in the design.** For example, the owner rejected a moon/sun theme toggle in the header. In their words: *"do not add any moon icon randomly - as long as it wasn't in the design, do not put it there."*
3. **Light and dark mode are switched only in Settings → Appearance** (Light, Dark or System). Nowhere else.
4. **Every control must work.** The owner's main complaint after Stage 3 was buttons that did nothing (side panel, filters, sort, settings). A button with no handler is a bug. If Figma has no screen for what a control opens, build the smallest version in the same visual language and tell the owner you did.
5. **All changes go through pull requests to `main`**, staged by feature. Each PR gets a Vercel preview, and the owner reviews and merges. Don't push to `main` directly.
6. **Explain as you go.** The owner wants to learn: say what you're doing and why, in plain words, without jargon.

## 3. Sources of truth

| What | Where |
| --- | --- |
| Design system (tokens, components, patterns, screen list, review notes) | `docs/design/design.md` (copied from the project files) |
| Notes on the Accounts screens | `docs/design/accounts-screen-notes.md` |
| Empty-state illustrations (source SVGs) | `docs/design/illustrations/empty-*.svg` |
| Figma file | Key `7gVV6Qe5dbzJJ7y6zjAw0T`, page "CRM Interface 🎨" (node `3654:14233`) |

### Figma: how to read it

Use the Figma MCP server (it may need to be connected in your Claude Code setup):

1. `create_session` with the file key, then reuse the session id.
2. `get_screenshot` (nodeId, maxDimension ~1100) to see a screen. This is the fastest check.
3. `get_design_context` for exact spacing and values. Load the `figma-design-to-code` skill first.
4. `get_variable_defs` for colour variables.
5. `download_assets` (svg) for icons and logos. The SVG export includes the canvas background, so keep only the inner logo group.

The whole page's `get_metadata` is about 12 MB. Don't read it raw. Save it to a file and pull out frame names with a regex.

**Screen frames (node ids)**, grouped by area:

- **Accounts:** base `3654:14234`; 01 list hover `3656:2896`; 02 row menu `3656:3516`; 03 bulk `3656:4245`; 04 v2 panel `3688:17131`; 04 v2 more menu `3810:2830`; 05 v2 activity `3688:18165`; 06 v2 full page `3691:18389`; 07–09 new account `3662:6022`, `3662:6254`, `3662:6530`; 10 saved views `3664:7566`; 11–13 filters `3664:8285`, `3664:9048`, `3664:9799`; 14 sort `3664:10470`; 15 columns `3664:11166`; 16–17 import `3665:10532`, `3665:10797`; 18 empty `3665:11112`; 19 no results `3665:11759`; 20 delete `3665:12410`; 21 Ask Hermes `3666:12636`; 22 dark sample `3666:13351`.
- **Hermes chat:** H01 `3676:13956`, H02 `3676:14276`, H03 `3676:14675`, H04 `3677:14818`, H05 `3677:15127`, H06 canvas `3677:15546`, H07 approve `3678:15602`, H08 review draft `3678:15945`, H09 done `3678:16305`, H10 search `3679:16349`, H11 missing source `3679:16682`, H12 dark `3679:16994`.
- **Hermes v2 (use these over H04, H05, H07–H09, H12, D01, D02):** H04 `4007:47242`, H05 `4007:47548`, H05b `4007:47868`, H07 `4008:48139`, H08 `4008:48523`, H09 `4008:48903`, H12 `4010:50591`, H13 import `4009:48984`, H14 small change `4009:49401`, D01 `4010:49521`, D02 `4010:49917`, When Hermes asks `4010:50680`. See `design.md` §14.11.
- **Daily Brief:** D01 `3734:20590`, D02 `3737:20735`, D03 `3737:21158`, D04 dark `3737:21504`, D05 `3813:4160`.
- **Onboarding:** O01 `3739:21833`, O02 `3792:70627`, O03 `3739:22018`, O04 `3739:22162`, O05 `3739:22238`, O06 `3739:22314`, O07 `3815:3899`.
- **Records:** C01 contacts `3740:22748`, C02 contact record `3742:23388`, C03 deals `3741:22470`, C04 stage suggestion `3741:23264`, C05 drag `3741:24093`, C06 deal record `3742:23983`, C07 filter deals `3806:4469`.
- **Meetings:** M01 `3744:24282`, M02 `3744:24740`, M03 `3744:25116`, M04 dark `3744:25533`.
- **Notifications:** N01 `3745:25305`, N02 empty `3745:25682`.
- **Command menu:** K01 `3745:25927`, K02 search results `3745:26159`.
- **Build:** B01 agents `3746:26520`, B02 agent detail `3746:26918`, B03 knowledge `3746:27304`, B04 skills `3747:27281`, B05 workflows `3747:27660`, B06 builder `3747:28138`, B07 missing field `3808:2999`.
- **Settings:** S01 profile `3748:28072`, S02 members `3748:28468`, S03 connections `3748:28890`, S04 Hermes and permissions `3748:29373`, S05 billing `3748:29729`, S06 dark `3748:30127`; S04b add a rule `4049:57971`, S04c reset `4049:58386`, S08 activity log `4049:58859`.
- **Empty states:** E01 accounts `3755:29616`, E02 contacts `3755:29898`, E03 deals `3755:30164`, E04 meetings `3755:30455`.
- **Logo/Hermes:** `3820:129890`.

## 4. Stack and layout

- **Next.js 16.5.2** (App Router, Turbopack), **React 19.3.1**, TypeScript, plain CSS. No Tailwind and no UI library.
- **Icons:** HugeIcons (`@hugeicons/react` + `@hugeicons/core-free-icons`), usually at 14px. Check that a name exists before using it: `node -e "console.log(!!require('@hugeicons/core-free-icons').SomeIcon)"`.
- **`next.config.ts`:** `cacheComponents: true` and `partialPrefetching: true`. See the gotchas in §8.

```
src/
  app/
    layout.tsx                 root: fonts, theme init script in <head>
    page.tsx                   redirects into the app
    onboarding/                O01–O07 (no app shell)
    (app)/                     everything inside the side nav + main panel shell
      layout.tsx               Sidebar + <AccountsProvider>
      [section]/page.tsx       placeholder for agents, knowledge, skills, whats-new, help
      accounts/                list (AccountsView), side panel, modals, Ask Hermes, [id] full page
      contacts/                C01/C02 (ContactsTable)
      deals/                   C03–C05, C07 (DealsBoard)
      daily-brief/             D01–D03, D05; day-one/ = O07
      hermes/                  H01–H14: HermesChat (state), Thinking, Approvals (H07–H09, H13, H14), parts, task.ts, data.ts
      meetings/                M01 (MeetingsList), [id] M02/M03
      notifications/           N01/N02
      workflows/               B05 list, [id] B06/B07 editor (id "new" = blank template)
      settings/                layout + nav, [tab] = S01–S05 + notifications/general/appearance
  components/
    ui.tsx                     Icon, HermesLogo, WorkspaceLogo, Avatar, CompanyLogo, Tag, PersonPill, EmptyState, Breadcrumb, AskHermesButton
    Sidebar.tsx                side nav, workspace menu, collapse
    Overlay.tsx                usePopover() and Modal
    TableControls.tsx          Field/Filter/Sort types, applyFilters/applySorts, SortButton, FilterButton, FilterChips, CascadeFilterButton
    Composer.tsx               Hermes input: @mentions, /commands, attach, sources, model
    DraftEditor.tsx            "Edit with Hermes" on drafts
    Toast.tsx                  bottom toast with Undo or an action
    illustrations-data.ts      generated by scripts/build-illustrations.mjs
  lib/
    theme.tsx                  light/dark/system; data-theme on <html>; saved in localStorage
    data/                      demo data (accounts, account-details, deals, meetings, workflows)
    store/accounts.tsx         client context so Accounts edits are shared across pages
  styles/
    tokens.css                 primitives --p-*, semantic --crm-* for [data-theme="light"] and ["dark"]
    components.css             base components
    controls.css               popovers, chips, panels, modals, settings, contacts, cascade menu
public/
  brand/hermes.svg, brand/acme.svg   exact Figma logos
  logos/*.png                        12 company logos from Figma
  avatars/a0..a8.png                 people photos from Figma
  sources/*.svg                      Gmail, Slack, Google Calendar, LinkedIn badges
```

**Styling rule:** components use only semantic `--crm-*` tokens, never raw hex. A new colour means a token with both a light and a dark value in `tokens.css`. The token values were checked against the Figma variables on 17 Dec. Only `--crm-bg-row-selected` was off, and it was fixed.

## 5. Run it locally

You need Node 20 or newer (built with Node 22).

```bash
git clone https://github.com/jayolash/Hermes-AI-native-CRM.git
cd Hermes-AI-native-CRM
npm ci              # uses package-lock.json; if it errors on peer deps: npm install --legacy-peer-deps
npm run dev         # http://localhost:3000
npm run lint
npx tsc --noEmit
npm run build && npm run start    # production build, same as Vercel
```

**ESLint 10 peer warning:** `eslint-config-next` 16.5.2 pulls plugins (import, jsx-a11y, react) whose peer range stops at ESLint 9. `npm ls eslint` reports "invalid", but lint runs fine. Leave it unless it starts failing. The fix is to pin `"eslint": "^9"` or wait for updated plugins.

To regenerate the illustrations after a design change: `node scripts/build-illustrations.mjs docs/design/illustrations`.

## 6. Vercel

- **There are two Vercel projects on the same repo:** `hermes-ai-native-crm` (the real one) and **`hermes-ai-native-crm-yuye`**, a duplicate created during setup. Both build every PR, so you'll see two preview links. Use `hermes-ai-native-crm`. The owner can delete `-yuye` in Vercel (Project → Settings → Delete). Ask before suggesting it again.
- **The 404 after the first deploy** came from the framework preset. `vercel.json` now pins `"framework": "nextjs"`. If a deploy shows Vercel's 404 page, check Project Settings → Build & Development → Framework Preset = Next.js, and that the Output Directory is not overridden.
- The preview URL for a branch is shown in the Vercel bot comment on each PR.

## 7. What's built (Stages 1–3, PRs 1–3, all merged)

- **Shell:** side nav (workspace menu, collapse to icons), main panel, header bars, light and dark mode via Settings → Appearance (System follows the OS).
- **Accounts (01–22):**
  - List with the 12 Figma accounts and exact copy.
  - Clicking a row or pressing Space opens the 04 v2 side panel (Overview, Activity, Files). The arrow keys step through rows.
  - The panel's more menu: copy link, full page, follow, merge, archive, delete.
  - Full page at `/accounts/[id]` (06 v2).
  - Saved views, column settings (drag, show/hide, Hermes column), sort, filters (chips, condition editor, "describe a filter to Hermes"), bulk bar, new account with Hermes lookup, CSV import (3 steps), delete and merge modals, the Ask Hermes panel, empty and no-results states.
- **Contacts (C01/C02):** Figma people, record panel (brief, details, activity, schedule, add note), views, columns, sort, filters, new contact, CSV import.
- **Deals (C03–C05, C07):** board and list views, drag between stages, Hermes stage suggestion, sort, the C07 cascading filter menu, new deal, CSV import, stage menus, add stage, card menu (open account, move, delete). Deal data follows C04 as updated on 30 Dec, and C03 and C05–C09 in Figma show the same deals.
- **Hermes v2 (30 Dec):** thinking line with app logos, approval card with "Who gets it" and "Undo", 10 second undo on sent emails, import with merges, small changes done with Undo. Links to try: `/hermes?ask=Import these leads and assign them to the sales team` (opens with a sample file) and `/hermes?ask=Remind me to call Nan Yu on Thursday at 10`.
- **Hermes never deletes (owner, 31 Dec):** asked to delete, it says only a person can and links to the record (`cannotDelete` in `HermesChat.tsx`). Don’t add a delete approval card.
- **Hermes (H01–H12, PR 5):** chat start screen, @mention and /command menus, a scripted answer flow, attach, sources and model pickers, share and more menus.
- **Daily Brief (D01–D03, D05)**, plus a day-one variant (O07).
- **Meetings (M01–M03):** date range and filters, prep and notes docs, follow-up draft with Edit with Hermes.
- **Notifications (N01/N02).**
- **Workflows (B05–B07):** list, builder (add/duplicate/delete blocks, test, publish, fix a missing field), and a blank template at `/workflows/new`.
- **Onboarding (O01–O07).**
- **Settings (S01–S05):** Profile, Members (search, invite, roles), Connections (connect, manage, privacy exclusions, `?connect=Name` from Import), Hermes and permissions (`HermesPermissions.tsx`: add, edit or remove "Never" rules, reset to defaults; state in `src/lib/store/permissions.ts`), Activity log at `/settings/hermes/activity`, Billing (plan change, usage, real PDF invoices, card update). Also Appearance, Notifications and General.

**How each stage was checked:**
- `npm run lint`, `npx tsc --noEmit` and `npm run build` must pass.
- A Playwright run in light and dark that clicks through the screens and fails on console errors.
- A "dead button" scan that opens every route and lists buttons with no React handler (see §9).

Screenshots are in the project files under `build/`.

## 8. Gotchas already hit

- **Read `node_modules/next/dist/docs/` before using a Next API.** `AGENTS.md` warns that this Next.js differs from older versions, and it does.
- **`cacheComponents: true` rules:**
  - `dynamicParams` is not allowed.
  - Dynamic routes need `generateStaticParams`.
  - `useSearchParams()` must sit inside a `<Suspense>` (see `settings/[tab]/page.tsx`).
  - `params` is a Promise: `const { id } = await params`, with the type `PageProps<"/route/[id]">`.
- **Route types are generated at build.** `tsc` can complain about `PageProps<"/new/[route]">` until you run `npm run build` once.
- **A server component can't import data from a `"use client"` file.** Keep data in plain modules (`src/lib/data/*`, `settings/tabs.ts`).
- **React Compiler lint rules (`react-hooks/*`) are strict:**
  - Don't read refs during render. `usePopover()` deliberately uses a `data-pop` attribute (spread `{...pop.anchor}` on the wrapper), not a ref, so render code can read `pop.open`.
  - Don't call `setState` synchronously in an effect.
  - Don't call impure functions like `Date.now()` in component-scope helpers. Derive ids from existing data instead (see `nextId` in `WorkflowEditor.tsx`).
  - Don't write comma-expression statements (`a(), b()`) as a standalone line. Use braces.
- **Use `aria-selected` on tabs, not `aria-pressed`.** For radio groups use `aria-checked`. The `.segmented` CSS supports all three.
- **Stale dev state:** if odd type errors mention `.next/types`, run `rm -rf .next`. If port 3000 is busy, stop the old `next-server`.
- **`CompanyLogo`** shows a real logo for the 12 known company names (`logoSrc`) and a letter tile otherwise. Pass `src` for an image, not `colour`.
- **Avatars** use Figma photos chosen by name (`PHOTO_FOR` in `ui.tsx`), falling back to a name hash.

## 9. Useful checks to keep running

**Dead-button scan:** with `npm run start` on port 3100, run this in Node with Playwright (`npm i -D playwright` if needed). For each route:

```js
const dead = await page.evaluate(() => [...document.querySelectorAll('button,[role=button],a:not([href])')]
  .filter(el => { const k = Object.keys(el).find(k => k.startsWith('__reactProps')); const p = k ? el[k] : {};
    return !(p.onClick || p.onMouseDown) && !(el.type === 'submit' && el.closest('form')) && !el.closest('label') && !el.disabled; })
  .map(el => (el.getAttribute('aria-label') || el.innerText).trim()));
```

It only sees what is on screen, so open panels and menus first to check what's inside them.

## 10. What's left (suggested order)

1. **Done in PR 5 and earlier:** deal record (C06), command menu (K01/K02), Knowledge (B03), Skills (B04), Hermes H06–H12. Agents (B01/B02) are out of v1.
2. **Notifications N01** still says "Approve and send" and has no Undo. Ask the owner whether it should follow the v2 approval rules.
3. **Import review panel and import receipt** have no Figma screen; they follow H08 v2 and H09 v2. Confirm with the owner.
4. **"Send to clients" on a report (H06)** still sends straight away with the normal 5 second Undo message, not the v2 approval card.
5. **Empty states E02–E04** for Contacts, Deals and Meetings when there is no data. Accounts already has E01.
6. **Dark samples (D04, M04, H12, S06, 22):** compare the dark screens against these and fix any token mismatches.
7. **Settings → Notifications and General have no Figma screens.** They were built in the S01 style. Confirm with the owner, or wait for designs.
8. **Settled:** the current user is **"Joseph Ade"** everywhere (the owner chose it on 17 Dec 2026). `currentUser` in `src/lib/data/accounts.ts` is "Joseph Ade", and every "Joseph Maiwada" was renamed.
9. **ESLint 10 peer warning** (§5).
10. **Later: persistence.** Everything resets on reload. A backend, or at least `localStorage` for the stores, is a separate decision for the owner.

## 11. Working agreement with the owner

- Open a PR per stage or fix, from a feature branch, against `main`. Use the PR description to say what changed and how it was checked. Wait for the owner to merge.
- Before saying something matches Figma, take a screenshot of both and compare them.
- Keep replies short and in plain words. Lead with the result and the link to the PR or preview.
