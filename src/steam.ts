import * as p from '@clack/prompts';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn, execSync } from 'child_process';
import extract from 'extract-zip';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import type { ReadableStream as WebReadableStream } from 'stream/web';
import { t } from './i18n.js';

export const STEAMCMD_DIR = path.join(os.homedir(), '.steamcmd');
export const STEAMCMD_EXE = path.join(STEAMCMD_DIR, process.platform === 'win32' ? 'steamcmd.exe' : 'steamcmd');

const STEAMCMD_URL = 
    process.platform === 'win32' 
        ? 'https://steamcdn-a.akamaihd.net/client/installer/steamcmd.zip'
        : process.platform === 'darwin'
            ? 'https://steamcdn-a.akamaihd.net/client/installer/steamcmd_osx.tar.gz'
            : 'https://steamcdn-a.akamaihd.net/client/installer/steamcmd_linux.tar.gz';

export async function downloadSteamCMD(): Promise<void> {
    const s = p.spinner();
    s.start(t.downloadStart);
    
    if (!fs.existsSync(STEAMCMD_DIR)) {
        fs.mkdirSync(STEAMCMD_DIR, { recursive: true });
    }

    const isWin = process.platform === 'win32';
    const archiveName = isWin ? 'steamcmd.zip' : 'steamcmd.tar.gz';
    const archivePath = path.join(STEAMCMD_DIR, archiveName);
    
    try {
        const response = await fetch(STEAMCMD_URL);
        
        if (!response.ok) {
            throw new Error(`${t.downloadFail}: ${response.statusText}`);
        }
        
        if (!response.body) {
            throw new Error(t.bodyEmpty);
        }

        await pipeline(
            Readable.fromWeb(response.body as WebReadableStream),
            fs.createWriteStream(archivePath)
        );

        s.message(t.unzipping);
        
        if (isWin) {
            await extract(archivePath, { dir: STEAMCMD_DIR });
        } else {
            execSync(`tar -xzf "${archivePath}" -C "${STEAMCMD_DIR}"`);
            fs.chmodSync(STEAMCMD_EXE, 0o755);
        }
        
        fs.unlinkSync(archivePath);
        
        s.stop(t.downloadSuccess);
    } catch (error) {
        s.stop(t.downloadFail);
        throw error;
    }
}

export async function runSteamCMDArgs(args: string[]): Promise<void> {
    return new Promise<void>((resolve, reject) => {
        const wasRaw = process.stdin.isRaw;
        
        if (process.stdin.isTTY) {
            process.stdin.setRawMode(false);
        }
        process.stdin.pause();
        
        const child = spawn(STEAMCMD_EXE, args, { stdio: 'inherit' });
        
        child.on('close', (code: number | null) => {
            process.stdin.resume();
            if (process.stdin.isTTY && wasRaw) {
                process.stdin.setRawMode(true);
            }
            
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(`${t.processFailed} ${code}`));
            }
        });
        
        child.on('error', (err: Error) => {
            process.stdin.resume();
            if (process.stdin.isTTY && wasRaw) {
                process.stdin.setRawMode(true);
            }
            reject(err);
        });
    });
}
