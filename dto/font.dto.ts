export interface WebFontFamily {
    category?: string;
    kind: string;
    family: string;
    subsets: string[];
    variants: string[];
    version: string;
    lastModified: string;
    files: { [variant: string]: string };
}

export interface WebFont extends WebFontFamily {
    id: string
    defSubset: string,
    defVariant: string
}
