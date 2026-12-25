# CHANGELOG

## [v2.0.0] - 2026-12-25

### Added

- **Custom RichText Editor Plugin (`src/plugins/richtext/`)**: Zero-dependency vanilla JS WYSIWYG editor with toolbar (headings, inline formatting, lists, alignment, links, images, undo/redo, HTML source mode, word/character counter) and full Light/Dark theme support.
- **Independent Modular Plugin Architecture**: Plugins now live in `src/plugins/{name}/{name}.js|.scss` and compile independently to `dist/assets/plugin/{name}/{name}.js|.css` (`bootstrap-icons`, `chartjs`, `feathericons`, `flatpickr`, `richtext`, `simplebar`, `vector-maps`).
- **Custom Webpack 5 Pug &amp; HTML Plugins (`scripts/`)**: Added `PugWebpackPlugin` (with recursive folder scanning and watch dependency tracking) and `BeautifyHtmlWebpackPlugin` without third-party webpack plugins.
- **Responsive Multi-Level Blog Navbar**: Added responsive `.navbar-toggler`, dropdowns, and nested `.dropdown-submenu` support for desktop and mobile.
- **Redesigned Blog Comments &amp; Pagination**: Upgraded post comments (`home_post.pug`) with header count, sort menu, reply thread lines, and form toolbar; added custom responsive `_pagination.scss`.
- **Dashboard Overhaul**: Organized dashboard pages into `src/view/pages/dashboard/`, restructured `sidebar.pug` into clear sections, upgraded `dash_dashboard.pug` with KPI cards and Chart.js traffic overview, and completed `dash_messages.pug` and `dash_read_message.pug`.

### Changed

- **Migrated Icons from FontAwesome to Bootstrap Icons**: Replaced `@fortawesome/fontawesome-free` with `bootstrap-icons` across all templates and styles.
- **Unified `dist/assets/` Output Structure**: Moved compiled `css/`, `js/`, `fonts/`, `img/`, and `plugin/` bundles under `dist/assets/`.
- **Flat Styling**: Removed custom `box-shadow` styles across theme SCSS components and `.shadow-sm` classes in Pug views.
- **English Copy &amp; Grammar**: Standardized all pages in `src/view/pages/` to clean English, fixing spelling, grammar, and broken `.php` links.
- **Sass Compatibility**: Pinned `sass` to `1.109.0` for Bootstrap 5.3 compatibility and silenced third-party Sass deprecation warnings in `webpack.config.js`.

### Removed

- Removed unused and replaced dependencies: `@fortawesome/fontawesome-free`, `html-webpack-plugin`, `pug-loader`, `@sumotto/beautify-html-webpack-plugin`, `@babel/polyfill`, `@babel/plugin-syntax-dynamic-import`, `@babel/register`, `babel-eslint`, `file-loader`, and `url-loader`.
- Removed external Jodit CDN from `dash_add_page.pug` in favor of the built-in `richtext` plugin.

## [v1.0.0] - 2022-01-26

- Initial release
