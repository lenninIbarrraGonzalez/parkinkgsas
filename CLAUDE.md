# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15.5.6 application bootstrapped with `create-next-app`, using React 19, TypeScript, and Tailwind CSS v4. The project uses the App Router architecture and Turbopack for development and builds.

## Development Commands

```bash
# Start development server with Turbopack
npm run dev

# Build for production with Turbopack
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

The development server runs on http://localhost:3000

## Architecture

### App Router Structure

- Uses Next.js App Router (app/ directory)
- Root layout in `app/layout.tsx` configures Geist fonts (Sans and Mono) and global metadata
- Pages are defined as `page.tsx` files within the app directory
- Global styles in `app/globals.css` using Tailwind CSS v4 with `@import "tailwindcss"`

### Styling

- **Tailwind CSS v4** (latest version) with PostCSS integration
- Inline theme configuration using `@theme inline` directive in globals.css
- Custom CSS variables for colors: `--background` and `--foreground`
- Automatic dark mode via `prefers-color-scheme: dark`
- Font system uses CSS variables: `--font-geist-sans` and `--font-geist-mono`

### TypeScript Configuration

- Path alias `@/*` maps to root directory (configured in tsconfig.json)
- Strict mode enabled
- Target: ES2017
- Module resolution: bundler

### Linting

- ESLint configured with `next/core-web-vitals` and `next/typescript` presets
- Ignores: node_modules, .next, out, build directories, and next-env.d.ts

## Key Differences from Standard Setups

1. **Tailwind CSS v4**: Uses new import syntax (`@import "tailwindcss"`) instead of the old directives. No separate `tailwind.config.js` file.

2. **Turbopack**: Development and builds use `--turbopack` flag for faster performance.

3. **Inline Theming**: Theme configuration is done inline in CSS using `@theme inline` rather than separate config files.

## Project Structure

```
app/
  layout.tsx          # Root layout with fonts and metadata
  page.tsx            # Home page
  globals.css         # Global styles and Tailwind imports
public/               # Static assets (SVG icons)
```

¡IMPORTANTE!: HAGA ESTO PARA TODO EL CÓDIGO.
cada vez que ingrese un nuevo prompt con indicaciones de desarrollo guardalo en un archivo prompt-proyect.md en la carpeta claude
