/** Removes rows without a value and turns objects into JSON. rows: [[label, value, "text"?]] */
export function cleanRows(rows) {
    return rows
        .filter(([, value]) => !isEmpty(value))
        .map(([label, value, type]) => [label, typeof value === "string" ? value : JSON.stringify(value), type]);
}

function isEmpty(value) {
    if (value && typeof value === "object") {
        return Object.keys(value).length === 0;
    }
    return [undefined, null, false, "", "{}", "[]"].includes(value);
}

/** E.g. "char" or "many2one → res.partner". */
export function fieldType({ type, relation }) {
    return relation ? `${type} → ${relation}` : type;
}
