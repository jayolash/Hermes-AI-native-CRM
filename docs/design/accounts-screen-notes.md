# Accounts screen: design notes (read from Figma, read-only)

Source: Figma file "Design-skill", section "AI-native CRM" (node 3636:11142). Two frames, 1512x982: `dark` (3582:20221) and `light` (3582:21216). Same structure; dark node ids = light ids − 995.

## Layout
- Side nav 270px (bg light #F5F5F5 / dark #0A0A0A), padding 20/16.
  - Workspace switcher "Acme Inc." + collapse-sidebar icon.
  - Top group: Hermes (AI assistant), Daily Brief, Notifications (count 3), Meetings.
  - "Records": Accounts (selected), Contacts, Deals.
  - "Build": Agents, Knowledge, Skills, Workflows ("New" pill).
  - Bottom: Settings (blue unread dot), What's new, Help.
  - Hidden in file: search icon, an "audit" icon, a "Chats" section listing recent Hermes chats (Northwest lead follow up, SATE security development plan, Make a proposal for Acme, Sales VP metric).
- Main panel 1232x962, inset 10px top/right/bottom, rounded card on the nav background.
  - Row 1 (51px): breadcrumb "Accounts" (SemiBold, #0C8EF9). Hidden: "/ Krenshaw Technologies" (record detail state). Right: "Ask Hermes" button.
  - Row 2: "All Accounts" view dropdown, "Column settings" dropdown | "Import", primary "New Account".
  - Row 3: "Sort", "Filters".
  - Table: 40px rows, header row, 12 rows, sticky footer with totals ("12 Accounts", revenue sum, funding sum). Extends past the right edge (horizontal scroll).
  - Columns (width): Account 180 (checkbox, logo, name; "+" in header to add column), [hidden ICP Score 140], Category 180 (colored chip), Description 250 (truncated), Domain 150 (blue underlined link), Headcount 120, Annual Revenue 130 (right-aligned), Last Funding / Year 160 (green amount chip + year), Primary Contact 200 (avatar pill).

## Type
- Onest everywhere. 14px Regular for body/cells (line-height 1.5 in nav, 1.1 with text-box-trim in cells), 14px Medium for buttons/headers (tracking −0.14px), 12px for section labels (tracking 0.24px), chips and pills. 14 SemiBold for breadcrumb.

## Colors (no Figma variables bound; all hardcoded)
| Role | Light | Dark |
|---|---|---|
| App / nav bg | #F5F5F5 | #0A0A0A |
| Main panel bg | #FBFBFB | #171717 |
| Table header bg | #FCFCFC | #171717 |
| Footer bg | #FFFFFF | #1F1F1F |
| Border (chrome) | #E5E5E5 | #242424 |
| Border (table) | #E5E5E5 | #2E2E2E |
| Primary text | #242424 | #BFBFBF (cells) / #D2D2D2 (buttons) / #FFFFFF (workspace) |
| Nav item text | #242424 | #979797 |
| Muted text | #7A7A7A / #7B7B7B | #979797 / #686868 |
| Nav selected bg | #EBEBEB (text #101010) | #292929 (text #D2D2D2) |
| Secondary button | bg #FFFFFF, border #E5E5E5 | bg #1A1A1A, border #242424 |
| Primary button | bg #242424, text white | bg #FFFFFF, text #212121 (inverted) |
| Ask Hermes button | bg #F1F1F1 | bg #292929 |
| Accent / link | #0C8EF9 | #0C8EF9 |
| "New" pill | bg #FFE2E3, text #FB2C37 | bg #4F0216, text #F82C61 |
| Category chip (Product) | bg #FFF2DF, text #593D1F | bg #222222, text #BD966C |
| Funding chip | bg #DEFFE2, text #1B6E23 | bg #142217, text #3FA549 |
| Contact pill | bg #F0F0F0 | (dark grey) |
Other categories use their own hue (green Design Tool, purple Task Management, pink Payment, blue AI, magenta Communication).

## Radii / spacing
Buttons and nav items radius 8, height 30, padding 10, icon 14 with 10 gap. Chips radius 4, height 20. Pills radius 999. Cell padding 10 (first column 20 left).
