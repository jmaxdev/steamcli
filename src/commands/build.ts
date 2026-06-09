import * as p from '@clack/prompts';
import color from 'picocolors';
import { runSteamCMDArgs } from '../steam.js';
import { resolveUsername } from './helpers.js';
import { t } from '../i18n.js';
import type { AppConfig, RegisteredGame } from '../types.js';

export async function run(config: AppConfig, game: RegisteredGame): Promise<void> {
    p.note(t.noteBuildBody, t.noteBuildTitle);

    const user = await resolveUsername(config);

    let buildScript = game.buildScript;
    if (!buildScript) {
        const buildScriptPrompt = await p.text({
            message: `${t.buildScriptMsg} ${color.dim(`(${t.buildScriptHint})`)}`,
            placeholder: t.buildScriptPlaceholder,
            validate: (value: string | undefined): string | undefined => {
                if (!value) return t.buildScriptRequired;
                return undefined;
            }
        });
        if (p.isCancel(buildScriptPrompt)) {
            p.cancel(t.opCancelled);
            process.exit(0);
        }
        buildScript = buildScriptPrompt;
    }

    const desc = await p.text({
        message: t.descMsg,
        placeholder: t.descPlaceholder
    });
    if (p.isCancel(desc)) {
        p.cancel(t.opCancelled);
        process.exit(0);
    }

    const preview = await p.confirm({
        message: t.previewMsg,
        initialValue: false
    });
    if (p.isCancel(preview)) {
        p.cancel(t.opCancelled);
        process.exit(0);
    }

    const args = ['+login', user];
    if (preview) {
        args.push('+run_app_build', '-preview');
    } else {
        args.push('+run_app_build');
    }
    if (desc) {
        args.push('-desc', desc);
    }
    args.push(buildScript, '+quit');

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
