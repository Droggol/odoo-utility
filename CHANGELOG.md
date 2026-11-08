# Changelog

## v5.0 - 2026-12-24
### Added
- Inspector sidebar for Odoo 17+ (Alt+Shift+C or the popup): fields, buttons and list columns, with
  "Why hidden or read-only?", where a field is defined, view and record details,
  and a searchable list of the view's fields (hidden / read-only / required) for form, list and kanban views.
  Shows extra details when Odoo debug mode is on.
  Odoo stays fully visible beside the sidebar, which can be resized and remembers its side and width.
- PDF and HTML buttons next to each report in the Print menu (Odoo 17+), to open the report in a new tab as a PDF or as a web page.
- Popup shows the current Odoo tab (version, database, user) and recent Odoo.sh projects.
- Several custom quick-login users.
- Settings page suggests our other extensions (Odoo Debug).

### Improved
- Redesigned popup (one search for projects and links) and settings page.
- New extension icon.
- The script that runs on every website is now 1.4 KB instead of a 1.1 MB React bundle.
- Release builds are minified (`--mode production`).

### Fixed
- Updating the extension no longer resets your settings.
- Quick-login password is masked and kept on this device only (no longer synced).
- Odoo.sh projects are kept on this device only, so large accounts no longer hit the sync storage limit.

## v4.2 - 2026-08-14
### Fixed
- Adopt sync projects button with new Odoo.sh UI

## v4.1 - 2025-01-04
### Improved
- Removed reactjs warning
- Show login button properly

## v4.0 - 2024-12-04
### Improved
- Rewrite whole code based on reactjs and tailwindcss

### Added
- Added search to jump straight to Odoo.sh projects.

### Removed
- Removed navigation buttons.


## v3.2 - 2022-12-27
### Added
- Update Odoo version to 16.0.
- Dark mode for options page.
- Adopt Odoo dark mode for navigation button.


## v3.1 - 2022-10-04
### Added
- Dark theme.
- Rich navigation button.

### Fixed
- Few typos
- Block navigation button in POS


## v3.0 - 2022-02-17
### Added
- Initial release.
