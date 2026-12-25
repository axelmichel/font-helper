/** A font family as returned by the Google Fonts Developer API. */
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

/** A font family enriched by the server with a stable id and sensible defaults. */
export interface WebFont extends WebFontFamily {
    id: string;
    defSubset: string;
    defVariant: string;
}

/** Body of `POST /download`. The server resolves the font itself; it never trusts URLs from the client. */
export interface DownloadRequest {
    fontId: string;
    variants: string[];
}

/** Response of `POST /download`: file names, relative to the font store directory. */
export interface DownloadResponse {
    files: string[];
}

/** Shape of every error response the API sends. */
export interface ApiError {
    error: {
        status: number;
        message: string;
    };
}
