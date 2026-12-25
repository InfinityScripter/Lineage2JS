function equalScriptProperties(a: any, b: any): boolean {
    if (Object.is(a, b)) return true;
    if (!a || !b || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b) || (Array.isArray(a) && a.length !== b.length)) return false;

    const keys = Object.keys(a);

    if (keys.length !== Object.keys(b).length) return false;

    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];

        if (!Object.prototype.hasOwnProperty.call(b, key) || !equalScriptProperties(a[key], b[key])) return false;
    }

    return true;
}

export default equalScriptProperties;
