import * as p from '@clack/prompts';
import color from 'picocolors';
import { runSteamCMDArgs } from '../steam.js';
import { resolveRawUsername, parseArgs } from './helpers.js';
import { t } from '../i18n.js';
import type { AppConfig, RawAnswers } from '../types.js';

export async function run(config: AppConfig): Promise<void> {
    p.note(t.noteRawBody, t.noteRawTitle);

    const rawResult = await p.group(
        {
            user: () => resolveRawUsername(config),
            commands: () =>
                p.text({
                    message: `${t.rawCommandsMsg} ${color.dim(`(${t.rawCommandsHint})`)}`,
                    placeholder: t.rawCommandsPlaceholder,
                    validate: (value: string | undefined): string | undefined => {
                        if (!value) return t.rawCommandsRequired;
                        return undefined;
                    }
                })
        },
        {
            onCancel: () => {
                p.cancel(t.opCancelled);
                process.exit(0);
            }
        }
    );

    if (p.isCancel(rawResult)) {
        p.cancel(t.opCancelled);
        process.exit(0);
    }

    const raw = rawResult as RawAnswers;
    const customArgs = parseArgs(raw.commands);
    const args = ['+login', raw.user, ...customArgs];

    p.note(`steamcmd ${args.join(' ')}`, t.confirmHint);

    const confirm = await p.confirm({
        message: t.confirmMsg,
        initialValue: true
    });

    if (p.isCancel(confirm)) {
        p.cancel(t.execCancelled);
        process.exit(0);
    }

    if (!confirm) {
        p.cancel(t.execCancelled);
        return;
    }

    await runSteamCMDArgs(args);
}
