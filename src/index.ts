import * as p from '@clack/prompts';
import color from 'picocolors';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import { STEAMCMD_EXE, downloadSteamCMD } from './steam.js';
import { t, setLanguage } from './i18n.js';
import type { AppConfig, RegisteredGame } from './types.js';

import { run as runDrm } from './commands/drm.js';
import { run as runBuild } from './commands/build.js';
import { run as runBoth } from './commands/both.js';
import { run as runUpdate } from './commands/update.js';
import { run as runRaw } from './commands/raw.js';
import { run as runLink } from './commands/link.js';

const CONFIG_DIR = path.join(os.homedir(), '.steamcli');
const CONFIG_PATH = path.join(CONFIG_DIR, 'config.json');
const GAMES_DIR = path.join(CONFIG_DIR, 'games');

process.on('SIGINT', () => {
  console.clear();
  process.exit(0);
});



function loadConfig(): AppConfig {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const data = fs.readFileSync(CONFIG_PATH, 'utf-8');
      return JSON.parse(data) as AppConfig;
    }
  } catch {
  }
  return {};
}

function saveConfig(config: AppConfig): void {
  try {
    if (!fs.existsSync(CONFIG_DIR)) {
      fs.mkdirSync(CONFIG_DIR, { recursive: true });
    }
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 4), 'utf-8');
  } catch {
  }
}

function escapeVdfPath(val: string): string {
  return val.replace(/\\/g, () => '\\\\');
}

function getRelativeVdfPath(fromDir: string, toPath: string): string {
  if (path.isAbsolute(toPath)) {
    return escapeVdfPath(toPath);
  }
  const resolvedTarget = path.resolve(process.cwd(), toPath);
  const relativeResult = path.relative(fromDir, resolvedTarget);
  return escapeVdfPath(relativeResult);
}

interface VdfData {
  appId: string;
  contentRoot: string;
  buildOutput: string;
  betaBranch: string;
  depotId: string;
  depotFile: string;
}

function parseVdfInfo(appVdfPath: string): VdfData | null {
  try {
    if (!fs.existsSync(appVdfPath)) {
      return null;
    }
    const content = fs.readFileSync(appVdfPath, 'utf-8');
    const appIdMatch = content.match(/"AppID"\s+"([^"]+)"/i);
    const contentRootMatch = content.match(/"ContentRoot"\s+"([^"]+)"/i);
    const buildOutputMatch = content.match(/"BuildOutput"\s+"([^"]+)"/i);
    const setliveMatch = content.match(/"setlive"\s+"([^"]*)"/i);
    const depotsBlockMatch = content.match(/"Depots"\s*\{([\s\S]*?)\}/i);
    let depotId = '';
    let depotFile = '';
    if (depotsBlockMatch) {
      const depotLineMatch = depotsBlockMatch[1].match(/"([^"]+)"\s+"([^"]+)"/);
      if (depotLineMatch) {
        depotId = depotLineMatch[1];
        depotFile = depotLineMatch[2];
      }
    }
    return {
      appId: appIdMatch ? appIdMatch[1] : '',
      contentRoot: contentRootMatch ? contentRootMatch[1] : '',
      buildOutput: buildOutputMatch ? buildOutputMatch[1] : '',
      betaBranch: setliveMatch ? setliveMatch[1] : '',
      depotId,
      depotFile
    };
  } catch {
    return null;
  }
}

function updateVdfField(filePath: string, regex: RegExp, replacement: string): void {
  if (!fs.existsSync(filePath)) {
    return;
  }
  const content = fs.readFileSync(filePath, 'utf-8');
  const updated = content.replace(regex, replacement);
  fs.writeFileSync(filePath, updated, 'utf-8');
}

async function waitReturn(): Promise<void> {
  const response = await p.text({
    message: t.pressEnter,
    placeholder: '',
    validate: () => undefined
  });
  if (p.isCancel(response)) {
    process.exit(0);
  }
}

async function main(): Promise<void> {
  console.clear();

  const config = loadConfig();

  if (!config.language) {
    const langChoice = await p.select({
      message: 'Select language:',
      options: [
        { value: 'en', label: 'English' },
        { value: 'es', label: 'Español' }
      ]
    });

    if (p.isCancel(langChoice)) {
      p.cancel('Operation cancelled.');
      process.exit(0);
    }

    config.language = langChoice as 'en' | 'es';
    saveConfig(config);
  }

  setLanguage(config.language);

  try {
    if (!fs.existsSync(STEAMCMD_EXE)) {
      await downloadSteamCMD();
      await waitReturn();
    }

    while (true) {
      console.clear();
      p.intro(color.bgCyan(color.black(t.intro)));

      const statusLabel = config.linkedUser
        ? `${color.green(t.linkedUserStatus)} ${color.bold(config.linkedUser)}`
        : color.red(t.noLinkedUserStatus);

      p.note(statusLabel, 'Steam Account Status');

      const action = await p.select({
        message: t.selectAction,
        options: [
          { value: 'games', label: `[${t.actionListGames}]` },
          { value: 'add_game', label: `[${t.actionAddGame}]` },
          { value: 'link', label: `[${t.actionLink}]` },
          { value: 'language', label: `[${t.actionLanguage}]` },
          { value: 'exit', label: `[${t.actionExit}]` }
        ]
      });

      if (p.isCancel(action) || action === 'exit') {
        console.clear();
        process.exit(0);
      }

      if (action === 'add_game') {
        const name = await p.text({
          message: `${t.gameNameMsg} ${color.dim(`(${t.gameNameHint})`)}`,
          placeholder: t.gameNamePlaceholder,
          validate: (value: string | undefined): string | undefined => {
            if (!value) return t.gameNameRequired;
            return undefined;
          }
        });

        if (p.isCancel(name)) {
          continue;
        }

        const appId = await p.text({
          message: `${t.appIdMsg} ${color.dim(`(${t.appIdHint})`)}`,
          placeholder: t.appIdPlaceholder,
          validate: (value: string | undefined): string | undefined => {
            if (!value) return t.appIdRequired;
            return undefined;
          }
        });

        if (p.isCancel(appId)) {
          continue;
        }

        const inputExe = await p.text({
          message: `${t.inputExeMsg} ${color.dim(`(${t.inputExeHint})`)}`,
          placeholder: t.inputExePlaceholder
        });

        if (p.isCancel(inputExe)) {
          continue;
        }

        const outputExe = await p.text({
          message: `${t.outputExeMsg} ${color.dim(`(${t.outputExeHint})`)}`,
          placeholder: t.outputExePlaceholder
        });

        if (p.isCancel(outputExe)) {
          continue;
        }

        const flags = await p.select({
          message: t.flagsMsg,
          options: [
            { value: '0', label: t.flagsOpt0 },
            { value: '6', label: t.flagsOpt6 },
            { value: '32', label: t.flagsOpt32 },
            { value: '38', label: t.flagsOpt38 }
          ]
        });

        if (p.isCancel(flags)) {
          continue;
        }

        const installDir = await p.text({
          message: `${t.installDirMsg} ${color.dim(`(${t.installDirHint})`)}`,
          placeholder: t.installDirPlaceholder
        });

        if (p.isCancel(installDir)) {
          continue;
        }



        let finalBuildScript: string | undefined = undefined;

        if (!finalBuildScript) {
          const wantVdf = await p.confirm({
            message: t.generateVdfQuestion,
            initialValue: true
          });

          if (p.isCancel(wantVdf)) {
            continue;
          }

          if (wantVdf) {
            const defaultDepot = String(Number(appId) + 1 || '');
            const depotId = await p.text({
              message: t.depotIdMsg,
              placeholder: defaultDepot,
              defaultValue: defaultDepot,
              validate: (value: string | undefined): string | undefined => {
                if (!value) return t.depotIdRequired;
                return undefined;
              }
            });

            if (p.isCancel(depotId)) {
              continue;
            }

            const contentRoot = await p.text({
              message: t.contentRootMsg,
              placeholder: '.\\content',
              defaultValue: '.\\content'
            });

            if (p.isCancel(contentRoot)) {
              continue;
            }

            const defaultBuildOutput = path.join(CONFIG_DIR, 'output', appId);
            const buildOutput = await p.text({
              message: t.buildOutputMsg,
              placeholder: defaultBuildOutput,
              defaultValue: defaultBuildOutput
            });

            if (p.isCancel(buildOutput)) {
              continue;
            }

            const betaBranch = await p.text({
              message: t.betaBranchMsg,
              placeholder: t.betaBranchPlaceholder,
              validate: (value: string | undefined): string | undefined => {
                if (value) {
                  const cleaned = value.trim().toLowerCase();
                  if (cleaned === 'public' || cleaned === 'default') {
                    return t.betaBranchValidationError;
                  }
                }
                return undefined;
              }
            });

            if (p.isCancel(betaBranch)) {
              continue;
            }

            if (!fs.existsSync(GAMES_DIR)) {
              fs.mkdirSync(GAMES_DIR, { recursive: true });
            }

            const depotDir = path.join(CONFIG_DIR, 'depot', appId);
            if (!fs.existsSync(depotDir)) {
              fs.mkdirSync(depotDir, { recursive: true });
            }

            const appBuildFile = `app_build_${appId}.vdf`;
            const depotBuildFile = `depot_build_${depotId}.vdf`;

            const appBuildPath = path.join(GAMES_DIR, appBuildFile);
            const depotBuildPath = path.join(depotDir, depotBuildFile);

            const targetContentRoot = contentRoot || '.\\content';
            const targetBuildOutput = buildOutput || defaultBuildOutput;

            const vdfContentRoot = getRelativeVdfPath(GAMES_DIR, targetContentRoot);
            const vdfBuildOutput = getRelativeVdfPath(GAMES_DIR, targetBuildOutput);
            const depotContentRoot = getRelativeVdfPath(depotDir, targetContentRoot);

            const relativeDepotVdfPath = escapeVdfPath(path.relative(GAMES_DIR, depotBuildPath));

            const appBuildVdf = `"AppBuild"\n{\n\t"AppID" "${appId}"\n\t"Desc" "Build generated by steamcli"\n\t"ContentRoot" "${vdfContentRoot}"\n\t"BuildOutput" "${vdfBuildOutput}"\n\t"setlive" "${betaBranch || ''}"\n\t"Depots"\n\t{\n\t\t"${depotId}" "${relativeDepotVdfPath}"\n\t}\n}`;

            const depotBuildVdf = `"DepotBuild"\n{\n\t"DepotID" "${depotId}"\n\t"ContentRoot" "${depotContentRoot}"\n\t"FileMapping"\n\t{\n\t\t"LocalPath" "*"\n\t\t"DepotPath" "."\n\t\t"Recursive" "1"\n\t}\n\t"FileExclusion" "*.pdb"\n}`;

            fs.writeFileSync(appBuildPath, appBuildVdf, 'utf-8');
            fs.writeFileSync(depotBuildPath, depotBuildVdf, 'utf-8');

            const relativeAppBuildPath = path.relative(process.cwd(), appBuildPath);
            finalBuildScript = relativeAppBuildPath;
            p.note(`${t.vdfGeneratedSuccess}\n- ${appBuildPath}\n- ${depotBuildPath}`);
          }
        }

        if (!config.games) {
          config.games = [];
        }

        const newGame: RegisteredGame = {
          name,
          appId,
          inputExe: inputExe || undefined,
          outputExe: outputExe || undefined,
          flags: flags as string || undefined,
          buildScript: finalBuildScript,
          installDir: installDir || undefined
        };

        config.games.push(newGame);
        saveConfig(config);
        p.note(t.gameAddedSuccess);
        await waitReturn();
        continue;
      }

      if (action === 'link') {
        const linkedUser = await runLink();
        if (linkedUser) {
          config.linkedUser = linkedUser;
          saveConfig(config);
        }
        await waitReturn();
        continue;
      }

      if (action === 'language') {
        const newLang = await p.select({
          message: t.selectLanguage,
          options: [
            { value: 'en', label: 'English' },
            { value: 'es', label: 'Español' }
          ]
        });

        if (!p.isCancel(newLang)) {
          config.language = newLang as 'en' | 'es';
          saveConfig(config);
          setLanguage(config.language);
        }
        continue;
      }

      if (action === 'games') {
        if (!config.games || config.games.length === 0) {
          p.note(t.noGamesRegistered);
          await waitReturn();
          continue;
        }

        while (true) {
          console.clear();
          p.intro(color.bgCyan(color.black(t.actionListGames)));

          const gameOptions = [
            ...config.games.map((g, index) => ({
              value: String(index),
              label: `${g.name} (${g.appId})`
            })),
            { value: 'back', label: t.actionBack }
          ];

          const selectedIndexStr = await p.select({
            message: t.selectGameToEdit,
            options: gameOptions
          });

          if (p.isCancel(selectedIndexStr) || selectedIndexStr === 'back') {
            break;
          }

          const gameIndex = Number(selectedIndexStr);
          const game = config.games[gameIndex];

          while (true) {
            console.clear();
            p.intro(color.bgCyan(color.black(`${game.name} (${game.appId})`)));

            const gameAction = await p.select({
              message: t.selectAction,
              options: [
                { value: 'drm', label: t.actionDrm },
                { value: 'build', label: t.actionBuild },
                { value: 'both', label: t.actionBoth },
                { value: 'update', label: t.actionUpdate },
                { value: 'raw', label: t.actionRaw },
                { value: 'edit', label: t.actionEditGame },
                { value: 'delete', label: color.red(t.actionDeleteGame) },
                { value: 'back', label: t.actionBack }
              ]
            });

            if (p.isCancel(gameAction) || gameAction === 'back') {
              break;
            }

            if (gameAction === 'delete') {
              const confirm = await p.confirm({
                message: t.confirmDeleteGame,
                initialValue: false
              });

              if (!p.isCancel(confirm) && confirm) {
                config.games.splice(gameIndex, 1);
                saveConfig(config);
                p.note(t.gameDeletedSuccess);
                await waitReturn();
                break;
              }
              continue;
            }

            if (gameAction === 'edit') {
              while (true) {
                console.clear();
                p.intro(color.bgCyan(color.black(t.actionEditGame)));

                const appVdfPath = game.buildScript ? path.resolve(process.cwd(), game.buildScript) : '';
                const hasVdf = appVdfPath && fs.existsSync(appVdfPath);
                const vdfInfo = hasVdf ? parseVdfInfo(appVdfPath) : null;

                if (hasVdf && vdfInfo) {
                  const vdfDir = path.dirname(appVdfPath);
                  const oldDepotPath = path.resolve(vdfDir, vdfInfo.depotFile.replace(/\\\\/g, '\\'));
                  const targetDepotDir = path.join(CONFIG_DIR, 'depot', game.appId);
                  const expectedDepotFile = `depot_build_${vdfInfo.depotId}.vdf`;
                  const expectedDepotPath = path.join(targetDepotDir, expectedDepotFile);

                  if (!fs.existsSync(expectedDepotPath)) {
                    if (fs.existsSync(oldDepotPath)) {
                      if (!fs.existsSync(targetDepotDir)) {
                        fs.mkdirSync(targetDepotDir, { recursive: true });
                      }
                      fs.renameSync(oldDepotPath, expectedDepotPath);
                      try {
                        fs.rmdirSync(path.dirname(oldDepotPath));
                      } catch { }
                    } else {
                      if (!fs.existsSync(targetDepotDir)) {
                        fs.mkdirSync(targetDepotDir, { recursive: true });
                      }
                      const absoluteContentRoot = path.resolve(vdfDir, vdfInfo.contentRoot.replace(/\\\\/g, '\\'));
                      const newDepotContentRoot = getRelativeVdfPath(targetDepotDir, absoluteContentRoot);
                      const depotBuildVdf = `"DepotBuild"\n{\n\t"DepotID" "${vdfInfo.depotId}"\n\t"ContentRoot" "${newDepotContentRoot}"\n\t"FileMapping"\n\t{\n\t\t"LocalPath" "*"\n\t\t"DepotPath" "."\n\t\t"Recursive" "1"\n\t}\n\t"FileExclusion" "*.pdb"\n}`;
                      fs.writeFileSync(expectedDepotPath, depotBuildVdf, 'utf-8');
                    }

                    const newRelativeDepotVdfPath = escapeVdfPath(path.relative(vdfDir, expectedDepotPath));
                    const oldDepotEscaped = vdfInfo.depotId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const oldDepotFileEscaped = vdfInfo.depotFile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const depotRegex = new RegExp(`"${oldDepotEscaped}"\\s+"${oldDepotFileEscaped}"`, 'i');
                    updateVdfField(appVdfPath, depotRegex, `"${vdfInfo.depotId}" "${newRelativeDepotVdfPath}"`);

                    const updatedVdfInfo = parseVdfInfo(appVdfPath);
                    if (updatedVdfInfo) {
                      vdfInfo.depotFile = updatedVdfInfo.depotFile;
                    }
                  }
                }

                const editOptions = [
                  { value: 'name', label: `${t.editName} (${game.name})` },
                  { value: 'appId', label: `${t.editAppId} (${game.appId})` },
                  { value: 'inputExe', label: `${t.editInputExe} (${game.inputExe || ''})` },
                  { value: 'outputExe', label: `${t.editOutputExe} (${game.outputExe || ''})` },
                  { value: 'flags', label: `${t.editFlags} (${game.flags || ''})` },
                  { value: 'buildScript', label: `${t.editBuildScript} (${game.buildScript || ''})` },
                  { value: 'installDir', label: `${t.editInstallDir} (${game.installDir || ''})` }
                ];

                if (hasVdf && vdfInfo) {
                  editOptions.push(
                    { value: 'vdfDepotId', label: `${t.editDepotId} (${vdfInfo.depotId})` },
                    { value: 'vdfContentRoot', label: `${t.editContentRoot} (${vdfInfo.contentRoot.replace(/\\\\/g, '\\')})` },
                    { value: 'vdfBuildOutput', label: `${t.editBuildOutput} (${vdfInfo.buildOutput.replace(/\\\\/g, '\\')})` },
                    { value: 'vdfBetaBranch', label: `${t.editBetaBranch} (${vdfInfo.betaBranch})` }
                  );
                }

                editOptions.push({ value: 'back', label: t.actionBack });

                const editAction = await p.select({
                  message: `${color.bold(game.name)} (${game.appId})`,
                  options: editOptions
                });

                if (p.isCancel(editAction) || editAction === 'back') {
                  break;
                }

                if (editAction === 'appId') {
                  const val = await p.text({
                    message: `${t.appIdMsg} ${color.dim(`(${t.appIdHint})`)}`,
                    placeholder: t.appIdPlaceholder,
                    defaultValue: game.appId,
                    validate: (value: string | undefined): string | undefined => {
                      if (!value) return t.appIdRequired;
                      return undefined;
                    }
                  });

                  if (p.isCancel(val)) {
                    continue;
                  }

                  const oldAppId = game.appId;
                  const newAppId = val;

                  if (hasVdf && vdfInfo && oldAppId !== newAppId) {
                    const vdfDir = path.dirname(appVdfPath);
                    const newAppVdfFile = `app_build_${newAppId}.vdf`;
                    const newAppVdfPath = path.join(vdfDir, newAppVdfFile);

                    updateVdfField(appVdfPath, /"AppID"\s+"[^"]+"/i, `"AppID" "${newAppId}"`);

                    if (vdfInfo.depotId && vdfInfo.depotFile) {
                      const oldDepotPath = path.resolve(vdfDir, vdfInfo.depotFile.replace(/\\\\/g, '\\'));
                      if (fs.existsSync(oldDepotPath)) {
                        const newDepotId = String(Number(newAppId) + 1 || '');
                        const newDepotFile = `depot_build_${newDepotId}.vdf`;
                        const newDepotDir = path.join(CONFIG_DIR, 'depot', newAppId);
                        if (!fs.existsSync(newDepotDir)) {
                          fs.mkdirSync(newDepotDir, { recursive: true });
                        }
                        const newDepotPath = path.join(newDepotDir, newDepotFile);

                        updateVdfField(oldDepotPath, /"DepotID"\s+"[^"]+"/i, `"DepotID" "${newDepotId}"`);
                        fs.renameSync(oldDepotPath, newDepotPath);

                        try {
                          fs.rmdirSync(path.dirname(oldDepotPath));
                        } catch { }

                        const newRelativeDepotVdfPath = escapeVdfPath(path.relative(vdfDir, newDepotPath));

                        const oldDepotEscaped = vdfInfo.depotId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                        const oldDepotFileEscaped = vdfInfo.depotFile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                        const depotRegex = new RegExp(`"${oldDepotEscaped}"\\s+"${oldDepotFileEscaped}"`, 'i');
                        updateVdfField(appVdfPath, depotRegex, `"${newDepotId}" "${newRelativeDepotVdfPath}"`);
                      }
                    }

                    fs.renameSync(appVdfPath, newAppVdfPath);
                    game.buildScript = path.relative(process.cwd(), newAppVdfPath);
                  }

                  game.appId = newAppId;
                  saveConfig(config);
                  p.note(t.gameUpdatedSuccess);
                  await waitReturn();
                  continue;
                }

                if (editAction === 'vdfDepotId' && hasVdf && vdfInfo) {
                  const val = await p.text({
                    message: t.depotIdMsg,
                    placeholder: vdfInfo.depotId,
                    defaultValue: vdfInfo.depotId,
                    validate: (value: string | undefined): string | undefined => {
                      if (!value) return t.depotIdRequired;
                      return undefined;
                    }
                  });

                  if (p.isCancel(val)) {
                    continue;
                  }

                  const oldDepotId = vdfInfo.depotId;
                  const newDepotId = val;
                  if (oldDepotId !== newDepotId) {
                    const vdfDir = path.dirname(appVdfPath);
                    const oldDepotPath = path.resolve(vdfDir, vdfInfo.depotFile.replace(/\\\\/g, '\\'));
                    const depotDir = path.dirname(oldDepotPath);
                    const newDepotFile = `depot_build_${newDepotId}.vdf`;
                    const newDepotPath = path.join(depotDir, newDepotFile);

                    if (fs.existsSync(oldDepotPath)) {
                      updateVdfField(oldDepotPath, /"DepotID"\s+"[^"]+"/i, `"DepotID" "${newDepotId}"`);
                      fs.renameSync(oldDepotPath, newDepotPath);
                    }

                    const newRelativeDepotVdfPath = escapeVdfPath(path.relative(vdfDir, newDepotPath));

                    const oldDepotEscaped = oldDepotId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const oldDepotFileEscaped = vdfInfo.depotFile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const depotRegex = new RegExp(`"${oldDepotEscaped}"\\s+"${oldDepotFileEscaped}"`, 'i');
                    updateVdfField(appVdfPath, depotRegex, `"${newDepotId}" "${newRelativeDepotVdfPath}"`);
                  }

                  p.note(t.gameUpdatedSuccess);
                  await waitReturn();
                  continue;
                }

                if (editAction === 'vdfContentRoot' && hasVdf && vdfInfo) {
                  const val = await p.text({
                    message: t.contentRootMsg,
                    placeholder: '.\\content',
                    defaultValue: vdfInfo.contentRoot.replace(/\\\\/g, '\\')
                  });

                  if (p.isCancel(val)) {
                    continue;
                  }

                  const vdfDir = path.dirname(appVdfPath);
                  const newEscapedContentRoot = getRelativeVdfPath(vdfDir, val);

                  updateVdfField(appVdfPath, /"ContentRoot"\s+"[^"]+"/i, `"ContentRoot" "${newEscapedContentRoot}"`);

                  const depotPath = path.resolve(vdfDir, vdfInfo.depotFile.replace(/\\\\/g, '\\'));
                  if (fs.existsSync(depotPath)) {
                    const depotDir = path.dirname(depotPath);
                    const newDepotContentRoot = getRelativeVdfPath(depotDir, val);
                    updateVdfField(depotPath, /"ContentRoot"\s+"[^"]+"/i, `"ContentRoot" "${newDepotContentRoot}"`);
                  }

                  p.note(t.gameUpdatedSuccess);
                  await waitReturn();
                  continue;
                }

                if (editAction === 'vdfBuildOutput' && hasVdf && vdfInfo) {
                  const val = await p.text({
                    message: t.buildOutputMsg,
                    placeholder: '.\\output',
                    defaultValue: vdfInfo.buildOutput.replace(/\\\\/g, '\\')
                  });

                  if (p.isCancel(val)) {
                    continue;
                  }

                  const vdfDir = path.dirname(appVdfPath);
                  const newEscapedBuildOutput = getRelativeVdfPath(vdfDir, val);

                  updateVdfField(appVdfPath, /"BuildOutput"\s+"[^"]+"/i, `"BuildOutput" "${newEscapedBuildOutput}"`);

                  p.note(t.gameUpdatedSuccess);
                  await waitReturn();
                  continue;
                }

                if (editAction === 'vdfBetaBranch' && hasVdf && vdfInfo) {
                  const val = await p.text({
                    message: t.betaBranchMsg,
                    placeholder: t.betaBranchPlaceholder,
                    defaultValue: vdfInfo.betaBranch,
                    validate: (value: string | undefined): string | undefined => {
                      if (value) {
                        const cleaned = value.trim().toLowerCase();
                        if (cleaned === 'public' || cleaned === 'default') {
                          return t.betaBranchValidationError;
                        }
                      }
                      return undefined;
                    }
                  });

                  if (p.isCancel(val)) {
                    continue;
                  }

                  updateVdfField(appVdfPath, /"setlive"\s+"[^"]*"/i, `"setlive" "${val || ''}"`);

                  p.note(t.gameUpdatedSuccess);
                  await waitReturn();
                  continue;
                }

                const key = editAction as keyof RegisteredGame;
                const val = await p.text({
                  message: t.fieldValueMsg,
                  placeholder: t.fieldValuePlaceholder,
                  defaultValue: game[key] || ''
                });

                if (p.isCancel(val)) {
                  continue;
                }

                if (val === '') {
                  delete game[key];
                } else {
                  game[key] = val;
                }

                saveConfig(config);
                p.note(t.gameUpdatedSuccess);
                await waitReturn();
              }
              continue;
            }

            if (gameAction === 'drm') {
              await runDrm(config, game);
            } else if (gameAction === 'build') {
              await runBuild(config, game);
            } else if (gameAction === 'both') {
              await runBoth(config, game);
            } else if (gameAction === 'update') {
              await runUpdate(config, game);
            } else if (gameAction === 'raw') {
              await runRaw(config);
            }

            await waitReturn();
          }
        }
        continue;
      }
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    p.outro(color.red(`${t.fatalError} ${errorMessage}`));
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
});
