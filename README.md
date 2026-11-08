<h1 align="center" style="border-bottom: 0px;">
    <img src="src/media/icon128.png"/>
    <div>Odoo Utility</div>
    <div>
        <a href="https://chrome.google.com/webstore/detail/odoo-utility/jllbemjkkabaohnjcnajhflahlkehmlf">
            <img src="https://img.shields.io/chrome-web-store/v/jllbemjkkabaohnjcnajhflahlkehmlf.svg?label=Chrome&color=1a73e8" alt="Chrome Version">
        </a>
        <a href="https://chrome.google.com/webstore/detail/odoo-utility/jllbemjkkabaohnjcnajhflahlkehmlf">
            <img src="https://img.shields.io/chrome-web-store/users/jllbemjkkabaohnjcnajhflahlkehmlf.svg?label=Installs&color=1a73e8" alt="Chrome Installs">
        </a>
        <a href="https://chrome.google.com/webstore/detail/odoo-utility/jllbemjkkabaohnjcnajhflahlkehmlf">
            <img src="https://img.shields.io/chrome-web-store/rating/jllbemjkkabaohnjcnajhflahlkehmlf.svg?label=Rating&color=1a73e8" alt="Chrome Ratings">
        </a>
    </div>
    <div>
        <a href="https://addons.mozilla.org/en-US/firefox/addon/odoo-utility/">
            <img src="https://img.shields.io/amo/v/odoo-utility.svg?label=Firefox&color=ff6611" alt="Firefox Version">
        </a>
        <a href="https://addons.mozilla.org/en-US/firefox/addon/odoo-utility/">
            <img src="https://img.shields.io/amo/users/odoo-utility.svg?label=Installs&color=ff6611" alt="Firefox Installs">
        </a>
        <a href="https://addons.mozilla.org/en-US/firefox/addon/odoo-utility/">
            <img src="https://img.shields.io/amo/rating/odoo-utility.svg?label=Rating&color=ff6611" alt="Firefox Ratings">
        </a>
    </div>
</h1>

Simple shortcuts and tools to save time.

<p align="center">
    <img src="src/media/screenshots/1.png" width="48%"/>
    <img src="src/media/screenshots/2.png" width="48%"/>
    <img src="src/media/screenshots/3.png" width="48%"/>
    <img src="src/media/screenshots/4.png" width="48%"/>
    <img src="src/media/screenshots/5.png" width="48%"/>
    <img src="src/media/screenshots/6.png" width="48%"/>
</p>

## Installation
- Install from <a href="https://chrome.google.com/webstore/detail/odoo-utility/jllbemjkkabaohnjcnajhflahlkehmlf">Chrome Web Store</a>
- Install from <a href="https://addons.mozilla.org/en-US/firefox/addon/odoo-utility/">Firefox Add-ons</a>

## Features
- **Inspector** (Odoo 17 and newer): a sidebar with the technical details of anything you pick on the page.
  - Element: the name, value and options of a field, button or list column, why it is hidden or read-only,
    and which module a field comes from.
  - View: the current view and its inherited views, and the fields of a form, list or kanban view.
    Search them, or show only the hidden, read-only or required ones.
  - Record: the ID, external ID, who created and changed it, and all loaded values.
  - Open it with the floating button in Odoo's backend, with <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>C</kbd> or from the popup.
    Odoo stays fully visible beside it, and it follows what you do in Odoo. You can resize it or move it to the other side.
- **Reports** (Odoo 17 and newer): PDF and HTML buttons in Odoo's Print menu, to open a report in a new tab without downloading it.
- **Quick login**: buttons for Admin, Demo, Portal and your own users on Odoo's login page.
- **Odoo.sh**: sync your projects once, then open them from the popup by name or from your recent projects.
- **Quick links** to the Odoo pages you use every day, in the same popup and search.
- **Light and dark mode**: follows your system, or choose one.

## Development

Install the packages

```
npm install
```

Build for Chrome

```
npm run build:chrome
```

Build for Firefox

```
npm run build:firefox
```

Rebuild on every change while developing (then reload the extension in the browser)

```
npm run watch
```

## Contributors

<a href="https://github.com/droggol/odoo-utility/graphs/contributors">
    <img src="https://contributors-img.firebaseapp.com/image?repo=droggol/odoo-utility"/>
</a>

## Release Notes

Detailed release notes are available [here](CHANGELOG.md).

## License

Code licensed under [MIT](LICENSE).

<a href="https://www.droggol.com">
    <img src="src/media/logo_black.svg" width="128" height="56"/>
</a>

## Other Tools
- [Odoo Debug](https://github.com/Droggol/OdooDebug) Browser Extension
- [Odoo Snippets](https://github.com/Droggol/VscOdooSnippets) for Visual Studio Code
