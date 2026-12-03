---
title: Design system
summary: shadcn components, color themes shared with the website, and the mascot password fields.
related: [pwa, blog]
code:
  [
    components/ui/,
    components/multi-select/,
    app/globals.css,
    components/theme-picker/,
    lib/theme/,
    components/password-input/,
    components/mascot/guard-robot/,
    lib/utils.ts,
    lib/dates/,
  ]
---

# Design system

## Components

shadcn components (style `base-vega`, built on `@base-ui/react`, lucide icons) live in `components/ui/`; add new ones with the shadcn CLI. `components/ui/` is exempt from the 100-line limit because it's CLI output.

shadcn has no multi-select: `components/multi-select/` (`MultiSelect`) builds one on the shadcn Select with Base UI's `multiple`, each option with a checkbox; closed, it shows the picked options as chips. Options with a `group` are listed under a checkbox of their own: ticking it picks every option of the group, unticking it drops them, and it shows ticked while all of them are picked (`components/multi-select/lib.ts`). A group with all its options picked shows as one chip. By default the closed select grows to more lines as chips are added; `singleLine` (used by the dictionary filters) keeps it one line high instead, the way Ant Design's `maxTagCount="responsive"` does: the chips that fit (measured by `use-visible-count.ts`), then "+N", and hovering them lists every picked option in a tooltip. With react-hook-form, wrap it in a `Controller` (see the Field picker in `components/words/word-form/`).

Use `cn()` from `lib/utils.ts` for class merging and `formatDateTime()` from `lib/dates/` for showing timestamps.

## Colors and themes

Colors come from the color theme, shared with the public website. `app/globals.css` defines the website's default palette as `--theme-*` variables and derives every shadcn token from them. Use the tokens (`bg-background`, `text-primary`, …) or `var(--theme-*)`, never hard-coded colors.

The theme picker (`components/theme-picker/`) is opened from the user menu under the user's name in the header, or a palette button when signed out. It saves the six picked colors in the `gp-theme` cookie on the parent domain, and the website does the same, so a pick on either site applies on both.

An inline `<head>` script applies it before first paint and drops the `dark` class for a light background.

The default is the "iris" preset; the previous default is kept as the "nocturne" preset. In production (`themePickerEnabled` in `lib/theme/constants.ts`) the picker and its menu item are hidden and the cookie is ignored (no `<head>` script, default `theme-color`), so everyone sees the defaults; the cookie is left in place because the website shares it. The website does the same.

`lib/theme/` mirrors `geekpower_website/lib/theme.ts` (cookie format, presets, ramp math), so **change both together**.

### The admin color

What only the Admin sees or can do is orange, so they can tell it from what teachers see too. The `--admin` token in `app/globals.css` (`text-admin`, `bg-admin/10`, `ring-admin`) is fixed like `--destructive` and isn't part of the theme, so the website doesn't need it. Use:

- `Button variant="admin"` (or `buttonVariants({ variant: "admin" })` on a link) for admin-only buttons: New organization, Rename, New teacher, Edit teacher, inviting a teacher, Move to organization
- `adminMenuItemClassName` (`components/admin/constants.ts`) on admin-only user-menu items: Organization, Administration, Docs
- `adminOnly` on `DeleteDialog` (deleting a contact message)
- `ring-2 ring-admin` on an admin-only card (the dashboard's "Organizations without a teacher")

## Password fields

Password fields use `components/password-input/` (`NewPasswordFields` is the new-password-twice pair). A button drawn as the mascot's glasses (eyes shut until hovered or the text shows) reveals the text, and the blindfolded mascot (`components/mascot/guard-robot/`) takes the blindfold off.

Wrap the form's card in `GuardedBox`: the robot hides behind it and steps out while any of its passwords shows. One robot per box, as on the login and set-password pages.
