<div align="center">
  <img src="./src/img/logo.png" alt="Pirulug Blog Theme Logo" width="96">
  <h1>Pirulug Blog Theme</h1>
  <p>Modern, lightweight Bootstrap 5.3 Blog &amp; Admin Dashboard theme with Light/Dark mode, modular plugins, and zero-dependency Pug compilation.</p>
  <p>
    <a href="https://github.com/pirulug/pirulug-blog-theme/releases"><img src="https://img.shields.io/github/v/release/pirulug/pirulug-blog-theme?style=flat-square&color=ff0055" alt="Release"></a>
    <a href="https://github.com/pirulug/pirulug-blog-theme/blob/master/LICENSE"><img src="https://img.shields.io/github/license/pirulug/pirulug-blog-theme?style=flat-square" alt="License"></a>
    <img src="https://img.shields.io/badge/Bootstrap-5.3-7952b3?style=flat-square&logo=bootstrap&logoColor=white" alt="Bootstrap 5.3">
    <img src="https://img.shields.io/badge/Webpack-5-8dd6f9?style=flat-square&logo=webpack&logoColor=black" alt="Webpack 5">
  </p>
</div>

<p align="center">
  <img src="./src/img/background.png" alt="Pirulug Blog Theme Preview">
</p>

## Features

- **Bootstrap 5.3 + Light / Dark / Auto Mode**: Seamless color mode switching powered by `data-bs-theme` with clean flat styling (no heavy box shadows).
- **Complete Blog &amp; Dashboard Views**: Includes public blog pages (Home, Articles, Single Post with threaded comments, Categories, Gallery, Search, Contact, About, Profile, Membership) and an organized Admin Dashboard (Overview, Posts, Categories, Comments, Pages, Gallery, Files, Messages, Subscribers, Widgets, Menu Editor, Users, Settings, Sign In/Up).
- **Responsive Navigation with Multi-Level Submenus**: Desktop flyout submenus and mobile accordion-style collapsible menus.
- **Bootstrap Icons**: Migrated completely from FontAwesome to `bootstrap-icons`.
- **Modular Plugin System (`src/plugins/`)**: Each plugin lives in its own independent folder (`{name}/{name}.js` + `{name}.scss`) and compiles separately into `dist/assets/plugin/{name}/{name}.js|.css`:
  - `richtext`: Custom zero-dependency Rich Text Editor with Light/Dark support, HTML source mode, and live word/character counter.
  - `bootstrap-icons`, `simplebar`, `feathericons`, `chartjs`, `flatpickr`, `vector-maps`.
- **Custom Webpack 5 Pug Pipeline (`scripts/`)**: Compiles `.pug` templates and formats `.html` output without `html-webpack-plugin`, `pug-loader`, or third-party HTML beautifiers.

## Project Structure

```text
pirulug-blog-theme/
├── scripts/                 # Custom Webpack 5 plugins (Pug compiler & HTML formatter)
├── src/
│   ├── fonts/               # Static font files
│   ├── img/                 # Static images & favicons
│   ├── js/                  # Core theme scripts (Bootstrap, theme toggle, sidebar, navbar)
│   ├── plugins/             # Independent plugins ({name}/{name}.js + {name}.scss)
│   ├── scss/                # Theme variables, mixins, components & layouts
│   └── view/
│       ├── config/          # Global Pug variables
│       ├── includes/        # Reusable partials (navbars, sidebar, footers)
│       ├── layouts/         # Base layouts (blog, dashboard, auth, home)
│       └── pages/           # Blog pages & dashboard/ subfolder
└── dist/
    ├── *.html               # Compiled HTML pages
    └── assets/
        ├── css/             # app.css
        ├── js/              # app.js
        ├── fonts/           # Compiled & copied fonts
        ├── img/             # Copied images
        └── plugin/{name}/   # Independent plugin bundles ({name}.js & {name}.css)
```

## Getting Started

### Prerequisites

- Node.js 22+
- [pnpm](https://pnpm.io/)

### Installation

```bash
git clone https://github.com/pirulug/pirulug-blog-theme.git
cd pirulug-blog-theme
pnpm install
```

### Available Scripts

| Command | Description |
| --- | --- |
| `pnpm start` | Starts the Webpack dev server on `http://localhost:6970` with live reload |
| `pnpm run dev` | Runs a development build into `dist/` |
| `pnpm run build` | Runs a minified production build into `dist/` |
| `pnpm run watch` | Watches `src/` and rebuilds automatically |
| `pnpm run deploy` | Deploys `dist/` to GitHub Pages |

## Adding a New Plugin

Create a folder inside `src/plugins/{name}/` containing `{name}.js` and `{name}.scss`. Webpack automatically detects it and emits:

- `dist/assets/plugin/{name}/{name}.js`
- `dist/assets/plugin/{name}/{name}.css`

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) for the full list of changes in each release.

## License

MIT &copy; [Pirulug](https://github.com/pirulug)
