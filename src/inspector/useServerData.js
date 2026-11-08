import { useEffect, useState } from "react";

/** Loads again when `deps` change. Returns { loading: true }, then { data } or { error }. */
export function useServerData(load, deps) {
    const [state, setState] = useState({ loading: true });
    useEffect(() => {
        let outdated = false; // `deps` changed before the answer came
        setState({ loading: true });
        load()
            .then(data => !outdated && setState({ data }))
            .catch(error => !outdated && setState({ error }));
        return () => {
            outdated = true;
        };
    }, deps);
    return state;
}
