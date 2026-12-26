# E.G.S. Pillay Scholarship Finder — VS Code setup

This is a file-for-file export of the existing project, not a redesign. No GitHub account, Git clone, login, payment setup or database setup is needed.

## Requirements

- Visual Studio Code.
- Node.js 22.12 or newer (Node.js 24 LTS recommended).
- A current Bun release (https://bun.sh). Bun is recommended because the existing project includes `bun.lock` and `bunfig.toml`.
- Internet access to install dependencies and load the existing Google Fonts stylesheet. The campus photo and favicon are included locally.

## Open and run

1. Extract the ZIP to a normal writable folder on your computer.
2. In VS Code choose **File → Open Folder** and select `egsp-scholarship-finder`, the folder containing `package.json`.
3. Open **Terminal → New Terminal** and run:

```sh
bun install --frozen-lockfile
bun run dev -- --host 127.0.0.1 --port 8080
```

4. Open the local address printed in the terminal (normally `http://127.0.0.1:8080`). Keep that terminal running while using the website. Stop it with Ctrl+C.

The four pages are `/`, `/discover`, `/college-aid`, and `/my-eligibility`. Open them through the navigation or directly in the browser. This is not a plain HTML folder: do not open source files in the browser or use VS Code Live Server.

If port 8080 is occupied, choose another port in the command. If `bun` is not recognised, install it and restart VS Code so the terminal sees it.

## Existing project commands

```sh
bun run test --maxWorkers=2   # Run the existing tests
bun run build               # Produce the existing production output
bun run preview             # Use the existing preview script
bun run lint                # Run the existing lint script
```

The exported production configuration retains the current Cloudflare/Nitro target. Running locally in VS Code does not require deploying it. Deployment to a different host may require host-specific setup; this export does not change the deployment target.

## What is included

- Every existing frontend page, site component and reusable UI component.
- Central scholarship data, client-side eligibility rules and existing tests.
- Existing server-side rendering entry, request middleware and error handling.
- All existing project configuration, `package.json` dependency declarations and `bun.lock` resolved versions.
- Original campus photograph and favicon.
- Generated route registration, original README, project instructions and roadmap.

There is no separate database backend, API service, authentication or payment integration in this project. Eligibility calculations run in the app. Student answers already saved in another browser/origin do not automatically migrate to your local address.

The project retains `@lovable.dev/vite-tanstack-config`; this is an existing package dependency, not a requirement to edit through Lovable. Do not remove it or add duplicate Vite plugins just to use VS Code. Error-reporting helpers retain their existing optional preview hooks.

`node_modules`, build output, caches, Git repository metadata and secrets are intentionally excluded. `bun install` downloads the declared dependencies. No credentials file is required by the current app.

## Folder structure (every original file)

```text
egsp-scholarship-finder/
  .gitignore
  .lovable/project.json
  .prettierignore
  .prettierrc
  AGENTS.md
  README.md
  bun.lock
  bunfig.toml
  components.json
  eslint.config.js
  package.json
  public/favicon.ico
  public/robots.txt
  roadmap.md
  src/assets/campus-hero.jpg
  src/components/site/ScholarshipViews.tsx
  src/components/site/SiteChrome.tsx
  src/components/ui/accordion.tsx
  src/components/ui/alert-dialog.tsx
  src/components/ui/alert.tsx
  src/components/ui/aspect-ratio.tsx
  src/components/ui/avatar.tsx
  src/components/ui/badge.tsx
  src/components/ui/breadcrumb.tsx
  src/components/ui/button.tsx
  src/components/ui/calendar.tsx
  src/components/ui/card.tsx
  src/components/ui/carousel.tsx
  src/components/ui/chart.tsx
  src/components/ui/checkbox.tsx
  src/components/ui/collapsible.tsx
  src/components/ui/command.tsx
  src/components/ui/context-menu.tsx
  src/components/ui/dialog.tsx
  src/components/ui/drawer.tsx
  src/components/ui/dropdown-menu.tsx
  src/components/ui/form.tsx
  src/components/ui/hover-card.tsx
  src/components/ui/input-otp.tsx
  src/components/ui/input.tsx
  src/components/ui/label.tsx
  src/components/ui/menubar.tsx
  src/components/ui/navigation-menu.tsx
  src/components/ui/pagination.tsx
  src/components/ui/popover.tsx
  src/components/ui/progress.tsx
  src/components/ui/radio-group.tsx
  src/components/ui/resizable.tsx
  src/components/ui/scroll-area.tsx
  src/components/ui/select.tsx
  src/components/ui/separator.tsx
  src/components/ui/sheet.tsx
  src/components/ui/sidebar.tsx
  src/components/ui/skeleton.tsx
  src/components/ui/slider.tsx
  src/components/ui/sonner.tsx
  src/components/ui/switch.tsx
  src/components/ui/table.tsx
  src/components/ui/tabs.tsx
  src/components/ui/textarea.tsx
  src/components/ui/toggle-group.tsx
  src/components/ui/toggle.tsx
  src/components/ui/tooltip.tsx
  src/hooks/use-mobile.tsx
  src/lib/eligibility.ts
  src/lib/error-capture.ts
  src/lib/error-page.ts
  src/lib/lovable-error-reporting.ts
  src/lib/page-meta.ts
  src/lib/scholarships.ts
  src/lib/utils.ts
  src/routeTree.gen.ts
  src/router.tsx
  src/routes/README.md
  src/routes/__root.tsx
  src/routes/college-aid.tsx
  src/routes/discover.tsx
  src/routes/index.tsx
  src/routes/my-eligibility.tsx
  src/server.ts
  src/start.ts
  src/styles.css
  src/test/app-routing.test.tsx
  src/test/eligibility.test.ts
  src/test/setup.ts
  tsconfig.json
  vite.config.ts
  vitest.config.ts
```

## Reading the source file by file

Open any file directly in VS Code. The separately supplied `SOURCE-CODE.md` also contains the exact text of every original text file in path order, including the dependency lockfile. Binary images are included in the ZIP instead of being printed as code.

## Integrity

`SOURCE-MANIFEST.json` records the byte size and SHA-256 digest of every original file at export time. `VS-CODE-SETUP.md` and `SOURCE-MANIFEST.json` are export documentation only; they do not change the website.
