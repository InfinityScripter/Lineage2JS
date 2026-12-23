/** @l2js/core still carries the author's checks of one Chronicle 4 map file, 20_21 (Cruma Tower). The Interlude file is another one, so they stopped its loading. */
module.exports = source => {
    const cleaned = source.replace(/if \(readable\.path === "assets\/maps\/20_21\.unr"\) \{[^}]*\}/g, "");
    if (cleaned === source) throw new Error("The checks of 20_21.unr are gone from @l2js/core, remove configs/drop-map-asserts.js.");
    return cleaned;
};
