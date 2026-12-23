export function validateString(value: unknown, name: string): string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`${name} must be a non-empty string.`);
    }

    return value.trim();
}

type NumberValidationOptions =
    | { mode: "normal" }
    | {
        mode: "specific";
        defaultValue?: number;
        integer?: boolean;
        min?: number;
        max?: number;
    };

export function validateNumber(
    value: unknown,
    name: string,
    options: NumberValidationOptions = { mode: "normal" }
): number {
    if (value === undefined || (typeof value === "string" && value.trim() === "")) {
        if (options.mode === "specific" && options.defaultValue !== undefined) {
            return options.defaultValue;
        }
        throw new Error(`${name} is required and must be a number.`);
    }

    if (typeof value !== "string" && typeof value !== "number") {
        throw new Error(`${name} must be a number.`);
    }

    const parsedValue = typeof value === "string" ? Number(value.trim()) : value;
    if (!Number.isFinite(parsedValue)) {
        throw new Error(`${name} must be a finite number.`);
    }
    if (options.mode === "specific") {
        if (options.integer && !Number.isInteger(parsedValue)) {
            throw new Error(`${name} must be an integer.`);
        }
        if (options.min !== undefined && parsedValue < options.min) {
            throw new Error(`${name} must be at least ${options.min}.`);
        }
        if (options.max !== undefined && parsedValue > options.max) {
            throw new Error(`${name} must be at most ${options.max}.`);
        }
    }

    return parsedValue;
}

export function validateBoolean(value: unknown, name: string, defaultValue: boolean): boolean {
    if (value === undefined) {
        return defaultValue;
    }
    if (typeof value !== "string") {
        throw new Error(`${name} must be "true" or "false".`);
    }

    switch (value.trim().toLowerCase()) {
        case "true":
            return true;
        case "false":
            return false;
        default:
            throw new Error(`${name} must be "true" or "false".`);
    }
}

export function validateEnum<const Values extends readonly string[]>(
    value: unknown,
    name: string,
    allowedValues: Values,
    defaultValue?: Values[number]
): Values[number] {
    if (value === undefined) {
        if (defaultValue !== undefined) {
            return defaultValue;
        }
        throw new Error(`${name} is required.`);
    }
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`${name} must be one of: ${allowedValues.join(", ")}.`);
    }

    const normalizedValue = value.trim();
    const matchedValue = allowedValues.find((allowedValue) => allowedValue === normalizedValue);
    if (matchedValue === undefined) {
        throw new Error(`${name} must be one of: ${allowedValues.join(", ")}.`);
    }

    return matchedValue;
}

export function validateUrl(
    value: unknown,
    name: string,
    allowedProtocols?: readonly string[]
): URL {
    const stringValue = validateString(value, name);
    let parsedUrl: URL;

    try {
        parsedUrl = new URL(stringValue);
    } catch {
        throw new Error(`${name} must be a valid URL.`);
    }

    if (
        !parsedUrl.hostname ||
        (allowedProtocols && !allowedProtocols.includes(parsedUrl.protocol))
    ) {
        const protocolDescription = allowedProtocols
            ? ` using ${allowedProtocols.join(" or ")}`
            : "";
        throw new Error(`${name} must be a valid URL${protocolDescription}.`);
    }

    return parsedUrl;
}
