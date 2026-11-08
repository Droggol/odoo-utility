import { CheckIcon, LinkIcon } from "@heroicons/react/16/solid";
import { useState } from "react";
import { useCopy } from "../../shared/ui";
import { cleanRows } from "../kinds/helpers";
import { Classes, call, currentView, findComponent, recordUrl, recordValues, toJson } from "../odoo";
import { ActionButton, Muted, Rows, SearchInput, Section, Snippet } from "../parts";
import { useServerData } from "../useServerData";

// The record of the picked element, or of the open form.
export default function RecordTab({ picked }) {
    const view = currentView();
    const pickedRecord = !picked?.isGone && picked?.details?.record;
    const record = pickedRecord || (view && findComponent(Classes.FormRenderer(), view)?.props.record);
    const [filter, setFilter] = useState("");
    const [copied, copy] = useCopy();
    if (!record) {
        return <Muted>Open a record, or pick one of its fields.</Muted>;
    }

    const values = recordValues(record);
    const shown = Object.fromEntries(Object.entries(values).filter(([name]) => name.includes(filter.trim().toLowerCase())));
    const { resModel, resId } = record;
    return (
        <div className="space-y-5">
            <Section
                title="Record"
                aside={
                    resId && (
                        <ActionButton icon={copied ? CheckIcon : LinkIcon} title="Copy a link to this record" onClick={() => copy(recordUrl(resModel, resId))}>
                            {copied ? "Copied" : "Copy link"}
                        </ActionButton>
                    )
                }
            >
                <Rows rows={cleanRows([["Model", resModel], ["ID", resId ? String(resId) : "not saved yet"], ["Name", values.display_name, "text"]])} />
                {resId && <Metadata model={resModel} id={resId} />}
            </Section>
            <Section title={`Values (${Object.keys(values).length})`}>
                <SearchInput value={filter} onChange={setFilter} placeholder="Search by field name" />
                <div className="mt-2">
                    <Snippet title="Loaded in this view" code={toJson(shown)} />
                </div>
            </Section>
        </div>
    );
}

function Metadata({ model, id }) {
    const { data } = useServerData(() => call(model, "get_metadata", [[id]]), [model, id]);
    if (!data) {
        return null;
    }
    const [meta] = data;
    const who = (user, date) => `${user ? user[1] : "?"} · ${date}`;
    return (
        <Rows
            rows={cleanRows([
                ["External ID", meta.xmlid || "none"],
                ["Created", who(meta.create_uid, meta.create_date), "text"],
                ["Updated", who(meta.write_uid, meta.write_date), "text"],
            ])}
        />
    );
}
