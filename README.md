# TypingSekho — Angular

TypingSekho is being migrated from a single-file static page to a modular Angular application.

## Requirements
- Node.js 20.11+ (or a current supported LTS)
- npm

## Local development
```bash
npm install
npm start
```
Open the local URL printed by Angular CLI.

## Production build
```bash
npm run build
```
The production output is generated in `dist/typingsekho/browser`.

## Project structure
- `src/app/pages` — route-level pages: typing practice, Learn Typing, Chapter 1
- `src/app/components` — reusable UI components, including statistics and keyboard/hand guide
- `src/app/services` — typing engine and lesson/finger-mapping data
- `src/app/models` — shared TypeScript interfaces
- `src/app/data` — typing passages
- `src/styles.css` — global design tokens and base styles

## Routes
- `/practice` — timed typing practice
- `/learn` — chapter list
- `/learn/chapter-1` — seven home-row lessons

Vercel is configured to build the Angular app and serve the generated browser output.