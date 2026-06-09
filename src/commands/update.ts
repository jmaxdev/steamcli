import * as p from '@clack/prompts';
import color from 'picocolors';
import { runSteamCMDArgs } from '../steam.js';
import { resolveUpdateUsername } from './helpers.js';
import { t } from '../i18n.js';
import type { AppConfig, RegisteredGame } from '../types.js';

export async function run(config: AppConfig, game: RegisteredGame): Promise<void> {
    p.note(t.noteUpdateBody, t.noteUpdateTitle);

    const user = await resolveUpdateUsername(config);

    let appId = game.appId;
    if (!appId) {
        const appIdPrompt = await p.text({
            message: `${t.appIdMsg} ${color.dim(`(${t.appIdHint})`)}`,
            placeholder: t.appIdPlaceholder,
            validate: (value: string | undefined): string | undefined => {
                if (!value) return t.appIdRequired;
                return undefined;
            }
        });
        if (p.isCancel(appIdPrompt)) {
            p.cancel(t.opCancelled);
            process.exit(0);
        }
        appId = appIdPrompt;
    }

    let installDir = game.installDir;
    if (installDir === undefined) {
        const installDirPrompt = await p.text({
            message: `${t.installDirMsg} ${color.dim(`(${t.installDirHint})`)}`,
            placeholder: t.installDirPlaceholder
        });
        if (p.isCancel(installDirPrompt)) {
            p.cancel(t.opCancelled);
            process.exit(0);
        }
        installDir = installDirPrompt;
    }

    const validate = await p.confirm({
        message: t.validateMsg,
        initialValue: true
    });
    if (p.isCancel(validate)) {
        p.cancel(t.opCancelled);
        process.exit(0);
    }

    const beta = await p.text({
        message: `${t.betaMsg} ${color.dim(`(${t.betaHint})`)}`,
        placeholder: ''
    });
    if (p.isCancel(beta)) {
        p.cancel(t.opCancelled);
        process.exit(0);
    }

    const betaPassword = await p.text({
        message: t.betaPasswordMsg,
        placeholder: ''
    });
    if (p.isCancel(betaPassword)) {
        p.cancel(t.opCancelled);
        process.exit(0);
    }

    const args: string[] = ['+login', user];
    if (installDir) {
        args.push('+force_install_dir', installDir);
    }
    args.push('+app_update', appId);
    if (validate) {
        args.push('validate');
    }
    if (beta) {
        args.push('-beta', beta);
    }
    if (betaPassword) {
        args.push('-betapassword', betaPassword);
    }
    args.push('+quit');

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
