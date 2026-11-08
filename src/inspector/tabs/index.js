// Each tab gets { picked, picking, onStartPicking, onPickElement } from Sidebar.jsx.
import ElementTab from "./ElementTab";
import RecordTab from "./RecordTab";
import ViewTab from "./ViewTab";

export const TABS = [
    { id: "element", label: "Element", Component: ElementTab },
    { id: "view", label: "View", Component: ViewTab },
    { id: "record", label: "Record", Component: RecordTab },
];
