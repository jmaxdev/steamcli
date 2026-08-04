interface KumoChildProcess {
    stdout: {
        on(event: 'data', listener: (chunk: Uint8Array) => void): void;
    } | null;
}

interface KumoAPI {
    version: string;
    env: Record<string, string | undefined>;
    file(path: string): {
        text(): Promise<string>;
        json<T = unknown>(): Promise<T>;
        exists(): boolean;
    };
    write(path: string, data: string | Uint8Array): Promise<void>;
    spawn(command: string, args?: string[], options?: object): KumoChildProcess;
    sleep(ms: number): Promise<void>;
    serve(options: { port?: number; fetch: (req: Request) => Promise<Response> | Response }): any;
    pkg: {
        readConfig(): Promise<unknown>;
    };
}

declare const Kumo: KumoAPI;


declare module "https://*" {
    const value: any;
    export default value;
}

declare module "http://*" {
    const value: any;
    export default value;
}


// Fallback declarations for packages without built-in types
declare module "@esbuild/win32-x64";
declare module "@types/yauzl";
declare module "buffer-crc32";
declare module "debug";
declare module "end-of-stream";
declare module "fast-wrap-ansi";
declare module "fd-slicer";
declare module "ms";
declare module "once";
declare module "pend";
declare module "pump";
declare module "wrappy";

// Dynamic URL modules for project dependencies
declare module "https://*/@clack/core" {
    export * from "@clack/core";
    const _default: any;
    export default _default;
}

declare module "http://*/@clack/core" {
    export * from "@clack/core";
    const _default: any;
    export default _default;
}

declare module "https://*/@clack/prompts" {
    export * from "@clack/prompts";
    const _default: any;
    export default _default;
}

declare module "http://*/@clack/prompts" {
    export * from "@clack/prompts";
    const _default: any;
    export default _default;
}

declare module "https://*/@esbuild/win32-x64" {
    export * from "@esbuild/win32-x64";
    const _default: any;
    export default _default;
}

declare module "http://*/@esbuild/win32-x64" {
    export * from "@esbuild/win32-x64";
    const _default: any;
    export default _default;
}

declare module "https://*/@types/node" {
    export * from "@types/node";
    const _default: any;
    export default _default;
}

declare module "http://*/@types/node" {
    export * from "@types/node";
    const _default: any;
    export default _default;
}

declare module "https://*/@types/yauzl" {
    export * from "@types/yauzl";
    const _default: any;
    export default _default;
}

declare module "http://*/@types/yauzl" {
    export * from "@types/yauzl";
    const _default: any;
    export default _default;
}

declare module "https://*/buffer-crc32" {
    export * from "buffer-crc32";
    const _default: any;
    export default _default;
}

declare module "http://*/buffer-crc32" {
    export * from "buffer-crc32";
    const _default: any;
    export default _default;
}

declare module "https://*/debug" {
    export * from "debug";
    const _default: any;
    export default _default;
}

declare module "http://*/debug" {
    export * from "debug";
    const _default: any;
    export default _default;
}

declare module "https://*/end-of-stream" {
    export * from "end-of-stream";
    const _default: any;
    export default _default;
}

declare module "http://*/end-of-stream" {
    export * from "end-of-stream";
    const _default: any;
    export default _default;
}

declare module "https://*/esbuild" {
    export * from "esbuild";
    const _default: any;
    export default _default;
}

declare module "http://*/esbuild" {
    export * from "esbuild";
    const _default: any;
    export default _default;
}

declare module "https://*/extract-zip" {
    export * from "extract-zip";
    const _default: any;
    export default _default;
}

declare module "http://*/extract-zip" {
    export * from "extract-zip";
    const _default: any;
    export default _default;
}

declare module "https://*/fast-string-truncated-width" {
    export * from "fast-string-truncated-width";
    const _default: any;
    export default _default;
}

declare module "http://*/fast-string-truncated-width" {
    export * from "fast-string-truncated-width";
    const _default: any;
    export default _default;
}

declare module "https://*/fast-string-width" {
    export * from "fast-string-width";
    const _default: any;
    export default _default;
}

declare module "http://*/fast-string-width" {
    export * from "fast-string-width";
    const _default: any;
    export default _default;
}

declare module "https://*/fast-wrap-ansi" {
    export * from "fast-wrap-ansi";
    const _default: any;
    export default _default;
}

declare module "http://*/fast-wrap-ansi" {
    export * from "fast-wrap-ansi";
    const _default: any;
    export default _default;
}

declare module "https://*/fd-slicer" {
    export * from "fd-slicer";
    const _default: any;
    export default _default;
}

declare module "http://*/fd-slicer" {
    export * from "fd-slicer";
    const _default: any;
    export default _default;
}

declare module "https://*/get-stream" {
    export * from "get-stream";
    const _default: any;
    export default _default;
}

declare module "http://*/get-stream" {
    export * from "get-stream";
    const _default: any;
    export default _default;
}

declare module "https://*/ms" {
    export * from "ms";
    const _default: any;
    export default _default;
}

declare module "http://*/ms" {
    export * from "ms";
    const _default: any;
    export default _default;
}

declare module "https://*/once" {
    export * from "once";
    const _default: any;
    export default _default;
}

declare module "http://*/once" {
    export * from "once";
    const _default: any;
    export default _default;
}

declare module "https://*/pend" {
    export * from "pend";
    const _default: any;
    export default _default;
}

declare module "http://*/pend" {
    export * from "pend";
    const _default: any;
    export default _default;
}

declare module "https://*/picocolors" {
    export * from "picocolors";
    const _default: any;
    export default _default;
}

declare module "http://*/picocolors" {
    export * from "picocolors";
    const _default: any;
    export default _default;
}

declare module "https://*/pump" {
    export * from "pump";
    const _default: any;
    export default _default;
}

declare module "http://*/pump" {
    export * from "pump";
    const _default: any;
    export default _default;
}

declare module "https://*/sisteransi" {
    export * from "sisteransi";
    const _default: any;
    export default _default;
}

declare module "http://*/sisteransi" {
    export * from "sisteransi";
    const _default: any;
    export default _default;
}

declare module "https://*/undici-types" {
    export * from "undici-types";
    const _default: any;
    export default _default;
}

declare module "http://*/undici-types" {
    export * from "undici-types";
    const _default: any;
    export default _default;
}

declare module "https://*/wrappy" {
    export * from "wrappy";
    const _default: any;
    export default _default;
}

declare module "http://*/wrappy" {
    export * from "wrappy";
    const _default: any;
    export default _default;
}

declare module "https://*/yauzl" {
    export * from "yauzl";
    const _default: any;
    export default _default;
}

declare module "http://*/yauzl" {
    export * from "yauzl";
    const _default: any;
    export default _default;
}

