// Odoo.sh projects and links as items: { title, subtitle, url, icon, color, keywords?, project? }
import { FolderIcon } from "@heroicons/react/16/solid";
import { LINKS, PURPLE } from "./links";

export function projectItem(project) {
    return {
        title: project.name,
        subtitle: [project.version, project.location].filter(Boolean).join(" · "),
        url: `https://www.odoo.sh${project.url}`,
        icon: FolderIcon,
        color: PURPLE,
        project,
    };
}

/** Every link and sub link as its own item. */
const LINK_ITEMS = LINKS.flatMap(({ title, url, icon, color, keywords, subLinks = [] }) => [
    { title, subtitle: url.replace("https://", ""), url, icon, color, keywords },
    ...subLinks.map(([subTitle, subUrl]) => ({ title: subTitle, subtitle: title, url: subUrl, icon, color, keywords })),
]);

/** text: in lower case. */
export function searchItems(text, projects) {
    const foundProjects = projects.filter(project => project.name.toLowerCase().includes(text));
    const foundLinks = LINK_ITEMS.filter(item => `${item.title} ${item.subtitle} ${item.keywords || ""}`.toLowerCase().includes(text));
    return [...foundProjects.map(projectItem), ...foundLinks];
}
