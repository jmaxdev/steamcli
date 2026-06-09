import * as p from '@clack/prompts';
import color from 'picocolors';
import { runSteamCMDArgs } from '../steam.js';
import { resolveUsername, saveConfig } from './helpers.js';
import { t } from '../i18n.js';
import type { AppConfig, RegisteredGame } from '../types.js';

export async function run(config: AppConfig, game: RegisteredGame): Promise<void> {
    p.note(t.noteBothBody, t.noteBothTitle);

    const user = await resolveUsername(config);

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

    let inputExe = game.inputExe;
    if (!inputExe) {
        const inputExePrompt = await p.text({
            message: `${t.inputExeMsg} ${color.dim(`(${t.inputExeHint})`)}`,
            placeholder: t.inputExePlaceholder,
            validate: (value: string | undefined): string | undefined => {
                if (!value) return t.inputExeRequired;
                return undefined;
            }
        });
        if (p.isCancel(inputExePrompt)) {
            p.cancel(t.opCancelled);
            process.exit(0);
        }
        inputExe = inputExePrompt;
    }

    let outputExe = game.outputExe;
    if (!outputExe) {
        const outputExePrompt = await p.text({
            message: `${t.outputExeMsg} ${color.dim(`(${t.outputExeHint})`)}`,
            placeholder: t.outputExePlaceholder,
            validate: (value: string | undefined): string | undefined => {
                if (!value) return t.outputExeRequired;
                return undefined;
            }
        });
        if (p.isCancel(outputExePrompt)) {
            p.cancel(t.opCancelled);
            process.exit(0);
        }
        outputExe = outputExePrompt;
    }

    let flags = game.flags;
    if (!flags) {
        const flagsPrompt = await p.select({
            message: t.flagsMsg,
            options: [
                { value: '0', label: t.flagsOpt0 },
                { value: '6', label: t.flagsOpt6 },
                { value: '32', label: t.flagsOpt32 },
                { value: '38', label: t.flagsOpt38 }
            ]
        });
        if (p.isCancel(flagsPrompt)) {
            p.cancel(t.opCancelled);
            process.exit(0);
        }
        flags = flagsPrompt as string;
    }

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

    const args = [
        '+login', user,
        '+drm_wrap', appId, inputExe, outputExe, 'drmtoolp', flags,
        '+run_app_build', buildScript,
        '+quit'
    ];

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

    try {
        await runSteamCMDArgs(args);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        if (errorMessage.includes('11') && flags === '0') {
            p.note(t.drmTlsErrorNote);
            const retryCompat = await p.confirm({
                message: t.drmTlsErrorRetryQuestion,
                initialValue: true
            });
            if (!p.isCancel(retryCompat) && retryCompat) {
                const retryArgs = [
                    '+login', user,
                    '+drm_wrap', appId, inputExe, outputExe, 'drmtoolp', '6',
                    '+run_app_build', buildScript,
                    '+quit'
                ];
                p.note(`steamcmd ${retryArgs.join(' ')}`, t.confirmHint);
                await runSteamCMDArgs(retryArgs);
                game.flags = '6';
                saveConfig(config);
                return;
            }
        }
        throw error;
    }
}
