// `color` needs full Tailwind class names, so Tailwind can find them. `wide` uses both columns.
import {
    BookOpenIcon,
    ChatBubbleLeftRightIcon,
    CloudIcon,
    CodeBracketIcon,
    CpuChipIcon,
    GlobeAltIcon,
    LifebuoyIcon,
    Squares2X2Icon,
} from "@heroicons/react/16/solid";

export const PURPLE = "bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-200";

export const LINKS = [
    { title: "Odoo", url: "https://www.odoo.com", icon: GlobeAltIcon, color: PURPLE },
    {
        title: "Odoo.sh", url: "https://www.odoo.sh", icon: CloudIcon, color: PURPLE,
        subLinks: [["Projects", "https://www.odoo.sh/project"]],
    },
    { title: "Runbot", url: "https://runbot.odoo.com", icon: CpuChipIcon, color: "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-200" },
    {
        title: "Odoo Support", url: "https://www.odoo.com/help", icon: LifebuoyIcon, color: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-200",
        subLinks: [["Tickets", "https://www.odoo.com/my/tasks"]],
    },
    { title: "Forum", url: "https://www.odoo.com/forum/help-1", icon: ChatBubbleLeftRightIcon, color: "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-200" },
    {
        title: "Apps Store", url: "https://apps.odoo.com", icon: Squares2X2Icon, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200",
        subLinks: [["Apps", "https://apps.odoo.com/apps/modules"], ["Themes", "https://apps.odoo.com/apps/themes"]],
    },
    {
        title: "Documentation", url: "https://www.odoo.com/documentation", icon: BookOpenIcon, wide: true, keywords: "docs",
        color: "bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-200",
        subLinks: [
            ["Videos", "https://www.odoo.com/slides/all"],
            ["User Docs", "https://www.odoo.com/documentation/latest/applications.html"],
            ["Developer", "https://www.odoo.com/documentation/latest/developer.html"],
            ["Installation", "https://www.odoo.com/documentation/latest/administration.html"],
        ],
    },
    {
        title: "GitHub", url: "https://github.com/odoo", icon: CodeBracketIcon, wide: true, keywords: "source code",
        color: "bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200",
        subLinks: [
            ["Source Code", "https://github.com/odoo/odoo/tree/master"],
            ["Issues", "https://github.com/odoo/odoo/issues"],
            ["Pull Requests", "https://github.com/odoo/odoo/pulls"],
        ],
    },
];
