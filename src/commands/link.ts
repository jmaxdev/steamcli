import * as p from '@clack/prompts';
import color from 'picocolors';
import { runSteamCMDArgs } from '../steam.js';
import { t } from '../i18n.js';

export async function run(): Promise<string | undefined> {
    p.note(t.linkBody, t.linkTitle);

    const answers = await p.group({
        user: () => p.text({
            message: `${t.userMsg} ${color.dim(`(${t.userHint})`)}`,
            placeholder: t.userPlaceholder,
            validate: (value: string | undefined): string | undefined => {
                if (!value) return t.userRequired;
                return undefined;
            }
        })
    }, {
        onCancel: () => {
            p.cancel(t.opCancelled);
            process.exit(0);
        }
    });

    if (p.isCancel(answers)) {
        p.cancel(t.opCancelled);
        process.exit(0);
    }

    const username = (answers as { user: string }).user;
    
    const s = p.spinner();
    s.start(`Testing login and caching credentials for ${username}...`);
    try {
        s.stop('Starting interactive login session...');
        await runSteamCMDArgs(['+login', username, '+quit']);
        
        p.outro(color.green(`${t.linkSuccess} ${username}`));
        return username;
    } catch {
        p.outro(color.red(t.linkFail));
        return undefined;
    }
}
