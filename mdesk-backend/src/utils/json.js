/**
 * Reads a JSON "list" column safely. An array stays an array; a JSON string (even one that was
 * accidentally saved twice, i.e. double-encoded) is parsed until it becomes an array. Anything else -> [].
 */
function toList(value) {
    let v = value;
    for (let i = 0; i < 3 && typeof v === 'string'; i++) {
        try { v = JSON.parse(v); } catch { return []; }
    }
    return Array.isArray(v) ? v : [];
}

module.exports = { toList };