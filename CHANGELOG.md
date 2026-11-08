# Changelog

## v5.1 - 2027-01-01
### Added
- Inspector for Odoo 17 and newer: a sidebar with the technical details of anything you pick on the page.
  - Element: the name, value and options of a field, button or list column, why it is hidden or read-only,
    and which module a field comes from.
  - View: the current view and its inherited views, and the fields of a form, list or kanban view.
    Search them, or show only the hidden, read-only or required ones.
  - Record: the ID, external ID, who created and changed it, and all loaded values.
  - Open it with the floating button in Odoo's backend, with Alt+Shift+C or from the popup.
    Odoo stays fully visible beside it. You can resize it or move it to the other side.
- PDF and HTML buttons in Odoo's Print menu (Odoo 17 and newer), to open a report in a new tab without downloading it.
- Click the popup's search bar to see the last 5 Odoo.sh projects you opened.
- When the inspector is on, a bar at the bottom of the popup shows the version and database of the current Odoo tab.
- Quick login: add as many users as you need, and choose which of Admin, Demo and Portal to show.

### Improved
- New design for the popup, the settings page and the icon.
- One search finds both projects and links, and highlights what you typed.
- Lighter on every website: 8 KB of code instead of 1.1 MB.
- The sync button on Odoo.sh tells how many projects it saved.

### Fixed
- Updating the extension no longer resets your settings.
- The quick-login password is hidden while you type and stays on this device. Before, it was synced to your other browsers.
- Odoo.sh projects stay on this device, so accounts with many projects no longer hit the browser's sync limit.

### Removed
- A project's status and GitHub link in the popup's search.
- Support for Firefox versions older than 128.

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
