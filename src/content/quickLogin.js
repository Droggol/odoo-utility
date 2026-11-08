// Adds "Log in as" buttons above the Odoo login form.
// Runs on every page, so it stays small: no React.
import { getLocal, getSettings } from "../shared/settings";

// Odoo's own sites, where test logins make no sense.
const SKIP_HOSTS = ["apps.odoo.com", "runbot.odoo.com", "www.odoo.com", "www.odoo.sh"];

async function addLoginButtons() {
    const form = document.querySelector("form.oe_login_form");
    const loginField = form?.querySelector(".field-login");
    if (!loginField || SKIP_HOSTS.includes(location.hostname)) {
        return;
    }
    const settings = await getSettings();
    if (!settings.showLoginButtons) {
        return;
    }
    const customUsers = (await getLocal("customLoginUsers")).filter(user => user.username);
    const builtinUsers = settings.builtinLoginUsers.map(name => ({ username: name, password: name, label: name[0].toUpperCase() + name.slice(1) }));
    const users = [...customUsers, ...builtinUsers];
    if (!users.length) {
        return;
    }

    const group = document.createElement("div");
    group.className = "btn-group btn-group-sm flex-wrap";
    for (const user of users) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn btn-primary";
        button.textContent = user.label || user.username;
        button.title = `Log in as ${user.username}`;
        button.addEventListener("click", () => {
            form.querySelector("#login").value = user.username;
            form.querySelector("#password").value = user.password;
            form.submit();
        });
        group.append(button);
    }
    const wrapper = document.createElement("div");
    wrapper.className = "mb-3 text-center";
    wrapper.innerHTML = '<div class="small mb-1">Log in as</div>';
    wrapper.append(group);
    form.insertBefore(wrapper, loginField);
}

addLoginButtons();
