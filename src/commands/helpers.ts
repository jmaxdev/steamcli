import * as p from '@clack/prompts';
import color from 'picocolors';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { t } from '../i18n.js';
import type { AppConfig } from '../types.js';

const CONFIG_DIR = path.join(os.homedir(), '.steamcli');
const CONFIG_PATH = path.join(CONFIG_DIR, 'config.json');

export function saveConfig(config: AppConfig): void {
    try {
        if (!fs.existsSync(CONFIG_DIR)) {
            fs.mkdirSync(CONFIG_DIR, { recursive: true });
        }
        fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 4), 'utf-8');
    } catch {
    }
}


export function parseArgs(input: string): string[] {
    const args: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < input.length; i++) {
        const char = input[i];
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ' ' && !inQuotes) {
            if (current) {
                args.push(current);
                current = '';
            }
        } else {
            current += char;
        }
    }
    if (current) {
        args.push(current);
    }
    return args;
}

export async function resolveUsername(config: AppConfig): Promise<string> {
    if (config.linkedUser) {
        const useLinked = await p.confirm({
            message: `${t.useLinkedQuestion} (${config.linkedUser})`,
            initialValue: true
        });
        if (p.isCancel(useLinked)) {
            p.cancel(t.opCancelled);
            process.exit(0);
        }
        if (useLinked) {
            return config.linkedUser;
        }
    }
    
    const otherUser = await p.text({
        message: `${t.userMsg} ${color.dim(`(${t.userHint})`)}`,
        placeholder: t.userPlaceholder,
        validate: (value: string | undefined): string | undefined => {
            if (!value) return t.userRequired;
            return undefined;
        }
    });
    if (p.isCancel(otherUser)) {
        p.cancel(t.opCancelled);
        process.exit(0);
    }
    return otherUser;
}

export async function resolveUpdateUsername(config: AppConfig): Promise<string> {
    if (config.linkedUser) {
        const option = await p.select({
            message: t.updateUserMsg,
            options: [
                { value: 'anonymous', label: 'anonymous' },
                { value: 'linked', label: `${t.useLinkedQuestion} (${config.linkedUser})` },
                { value: 'other', label: t.changeAccount }
            ]
        });
        if (p.isCancel(option)) {
            p.cancel(t.opCancelled);
            process.exit(0);
        }
        if (option === 'anonymous') return 'anonymous';
        if (option === 'linked') return config.linkedUser;
    }
    
    const otherUser = await p.text({
        message: `${t.userMsg} ${color.dim(`(${t.userHint})`)}`,
        placeholder: 'anonymous',
        defaultValue: 'anonymous',
        validate: (value: string | undefined): string | undefined => {
            if (!value) return t.userRequired;
            return undefined;
        }
    });
    if (p.isCancel(otherUser)) {
        p.cancel(t.opCancelled);
        process.exit(0);
    }
    return otherUser;
}

export async function resolveRawUsername(config: AppConfig): Promise<string> {
    if (config.linkedUser) {
        const option = await p.select({
            message: t.rawUserMsg,
            options: [
                { value: 'anonymous', label: 'anonymous' },
                { value: 'linked', label: `${t.useLinkedQuestion} (${config.linkedUser})` },
                { value: 'other', label: t.changeAccount }
            ]
        });
        if (p.isCancel(option)) {
            p.cancel(t.opCancelled);
            process.exit(0);
        }
        if (option === 'anonymous') return 'anonymous';
        if (option === 'linked') return config.linkedUser;
    }
    
    const otherUser = await p.text({
        message: `${t.userMsg} ${color.dim(`(${t.userHint})`)}`,
        placeholder: 'anonymous',
        defaultValue: 'anonymous',
        validate: (value: string | undefined): string | undefined => {
            if (!value) return t.userRequired;
            return undefined;
        }
    });
    if (p.isCancel(otherUser)) {
        p.cancel(t.opCancelled);
        process.exit(0);
    }
    return otherUser;
}
