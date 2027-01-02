const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function validateJsonObject(data) {
  return (
    data !== null &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    !(data instanceof Date)
  );
}

/**
 * Flatten a nested plain translation object into dot-notation key -> value pairs.
 */
export function flattenTranslations(obj, prefix = "") {
  const result = {};
  if (!validateJsonObject(obj)) {
    return result;
  }

  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_KEYS.has(key)) continue;

    const fullKey = prefix ? `${prefix}.${key}` : key;
    const val = obj[key];

    if (validateJsonObject(val)) {
      const nested = flattenTranslations(val, fullKey);
      Object.assign(result, nested);
    } else if (val !== undefined && val !== null) {
      result[fullKey] = String(val);
    } else {
      result[fullKey] = "";
    }
  }

  return result;
}

/**
 * Rebuild a nested plain object from dot-notation key -> value pairs.
 * Guards against prototype pollution keys.
 */
export function unflattenTranslations(flatMap) {
  const root = {};
  if (!validateJsonObject(flatMap)) {
    return root;
  }

  for (const [dotKey, value] of Object.entries(flatMap)) {
    const parts = String(dotKey).split(".").filter(Boolean);
    if (parts.length === 0) continue;
    if (parts.some((p) => FORBIDDEN_KEYS.has(p))) continue;

    let current = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!validateJsonObject(current[part])) {
        current[part] = {};
      }
      current = current[part];
    }

    current[parts[parts.length - 1]] = value;
  }

  return root;
}
