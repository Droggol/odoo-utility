import { ExclamationTriangleIcon, EyeIcon, EyeSlashIcon, PlusIcon, TrashIcon } from "@heroicons/react/16/solid";
import { useState } from "react";
import { useLocal } from "../shared/hooks";
import { cx, Switch } from "../shared/ui";
import { Card, Row, SMALL_BUTTON } from "./parts";

const BUILTIN_USERS = ["admin", "demo", "portal"];

export default function QuickLoginSection({ settings, update, showSaved }) {
    const [users, setUsers] = useLocal("customLoginUsers");
    const { showLoginButtons, builtinLoginUsers } = settings;

    async function saveUsers(newUsers) {
        await setUsers(newUsers);
        showSaved();
    }

    function toggleBuiltin(toggled) {
        const names = builtinLoginUsers.includes(toggled)
            ? builtinLoginUsers.filter(name => name !== toggled)
            : [...builtinLoginUsers, toggled];
        update({ builtinLoginUsers: BUILTIN_USERS.filter(name => names.includes(name)) }); // always in the same order
    }

    return (
        <Card title="Quick login" description="One-click login buttons on Odoo login pages.">
            <Row title="Show login buttons" description="Not shown on Odoo's own sites: www.odoo.com, www.odoo.sh, apps.odoo.com and runbot.odoo.com.">
                <Switch checked={showLoginButtons} onChange={checked => update({ showLoginButtons: checked })} label="Show login buttons" />
            </Row>
            {showLoginButtons && users && (
                <>
                    <Row title="Built-in users" description="For databases with demo data. The password is the same as the login. Click a name to show or hide its button.">
                        <div className="flex gap-1.5">
                            {BUILTIN_USERS.map(name => {
                                const on = builtinLoginUsers.includes(name);
                                return (
                                    <button
                                        key={name}
                                        type="button"
                                        aria-pressed={on}
                                        title={on ? `Hide the ${name} button` : `Show the ${name} button`}
                                        onClick={() => toggleBuiltin(name)}
                                        className={cx(
                                            "rounded-full border px-2.5 py-0.5 text-xs",
                                            on
                                                ? "border-primary-700 bg-primary-700 text-white hover:bg-primary-800 dark:border-primary-400 dark:bg-primary-400 dark:text-zinc-950 dark:hover:bg-primary-300"
                                                : "border-zinc-300 text-zinc-500 hover:border-zinc-400 hover:text-zinc-800 dark:border-zinc-600 dark:text-zinc-400 dark:hover:text-zinc-100",
                                        )}
                                    >
                                        {name}
                                    </button>
                                );
                            })}
                        </div>
                    </Row>
                    {/* One block, so there is no line between the title and the list. */}
                    <div>
                        <Row title="Your users" description="Shown before the built-in users.">
                            <button
                                type="button"
                                onClick={() => saveUsers([...users, { username: "", password: "" }])}
                                className={cx(SMALL_BUTTON, "flex items-center gap-1")}
                            >
                                <PlusIcon className="size-3.5" /> Add user
                            </button>
                        </Row>
                        <div className="space-y-2 px-5 pb-4">
                            {users.map((user, index) => (
                                <UserRow
                                    key={index}
                                    user={user}
                                    onChange={changed => saveUsers(users.map((u, i) => (i === index ? changed : u)))}
                                    onRemove={() => saveUsers(users.filter((_, i) => i !== index))}
                                />
                            ))}
                            <p className="flex gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
                                <ExclamationTriangleIcon className="size-4 shrink-0" />
                                Passwords are saved on this device only and are not encrypted. Use them only for test databases, never for live ones.
                            </p>
                        </div>
                    </div>
                </>
            )}
        </Card>
    );
}

function UserRow({ user, onChange, onRemove }) {
    const [showPassword, setShowPassword] = useState(false);
    const inputClass = "w-full rounded-lg border-zinc-200 bg-white px-2.5 py-1.5 text-sm focus:border-primary-500 focus:ring-primary-500 dark:border-zinc-700 dark:bg-zinc-800";
    return (
        <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
            <input aria-label="Login" placeholder="Login" value={user.username} onChange={e => onChange({ ...user, username: e.target.value })} className={inputClass} />
            <div className="relative">
                <input
                    aria-label="Password"
                    placeholder="Password"
                    type={showPassword ? "text" : "password"}
                    value={user.password}
                    onChange={e => onChange({ ...user, password: e.target.value })}
                    className={cx(inputClass, "pr-8")}
                />
                <button
                    type="button"
                    title={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                    {showPassword ? <EyeSlashIcon className="size-4" /> : <EyeIcon className="size-4" />}
                </button>
            </div>
            <button type="button" title="Remove" onClick={onRemove} className="grid size-8 place-items-center rounded-lg text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30">
                <TrashIcon className="size-4" />
            </button>
        </div>
    );
}
