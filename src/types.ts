export interface Translation {
    downloadStart: string;
    unzipping: string;
    downloadSuccess: string;
    downloadFail: string;
    bodyEmpty: string;
    processFailed: string;
    intro: string;
    selectAction: string;
    actionDrm: string;
    actionBuild: string;
    actionBoth: string;
    actionUpdate: string;
    actionRaw: string;
    actionExit: string;
    finished: string;
    
    noteDrmTitle: string;
    noteDrmBody: string;
    noteBuildTitle: string;
    noteBuildBody: string;
    noteBothTitle: string;
    noteBothBody: string;
    noteUpdateTitle: string;
    noteUpdateBody: string;
    noteRawTitle: string;
    noteRawBody: string;

    userMsg: string;
    userPlaceholder: string;
    userHint: string;
    userRequired: string;

    appIdMsg: string;
    appIdPlaceholder: string;
    appIdHint: string;
    appIdRequired: string;

    inputExeMsg: string;
    inputExePlaceholder: string;
    inputExeHint: string;
    inputExeRequired: string;
    
    outputExeMsg: string;
    outputExePlaceholder: string;
    outputExeHint: string;
    outputExeRequired: string;
    
    flagsMsg: string;
    flagsOpt0: string;
    flagsOpt6: string;
    flagsOpt32: string;
    flagsOpt38: string;

    buildScriptMsg: string;
    buildScriptPlaceholder: string;
    buildScriptHint: string;
    buildScriptRequired: string;
    
    descMsg: string;
    descPlaceholder: string;
    previewMsg: string;

    updateUserMsg: string;
    updateUserPlaceholder: string;
    installDirMsg: string;
    installDirPlaceholder: string;
    installDirHint: string;
    validateMsg: string;
    betaMsg: string;
    betaHint: string;
    betaPasswordMsg: string;

    rawUserMsg: string;
    rawCommandsMsg: string;
    rawCommandsPlaceholder: string;
    rawCommandsHint: string;
    rawCommandsRequired: string;

    confirmMsg: string;
    confirmHint: string;
    execCancelled: string;
    opCancelled: string;
    fatalError: string;

    actionLink: string;
    linkedUserStatus: string;
    noLinkedUserStatus: string;
    linkTitle: string;
    linkBody: string;
    linkSuccess: string;
    linkFail: string;
    useLinkedQuestion: string;
    changeAccount: string;

    actionLanguage: string;
    selectLanguage: string;
    pressEnter: string;
    actionGames: string;
    manageGamesTitle: string;
    actionListGames: string;
    actionAddGame: string;
    actionEditGame: string;
    actionDeleteGame: string;
    actionBack: string;
    gameNameMsg: string;
    gameNameRequired: string;
    gameNamePlaceholder: string;
    gameSelectMsg: string;
    gameSelectManual: string;
    gameAddedSuccess: string;
    gameUpdatedSuccess: string;
    gameDeletedSuccess: string;
    confirmDeleteGame: string;
    gameNameHint: string;
    gameEditOptions: string;
    editName: string;
    editAppId: string;
    editInputExe: string;
    editOutputExe: string;
    editFlags: string;
    editBuildScript: string;
    editInstallDir: string;
    editDepotId: string;
    editContentRoot: string;
    editBuildOutput: string;
    editBetaBranch: string;
    noGamesRegistered: string;
    selectGameToEdit: string;
    fieldValueMsg: string;
    fieldValuePlaceholder: string;
    generateVdfQuestion: string;
    depotIdMsg: string;
    depotIdPlaceholder: string;
    depotIdRequired: string;
    contentRootMsg: string;
    contentRootPlaceholder: string;
    buildOutputMsg: string;
    buildOutputPlaceholder: string;
    scriptsFolderMsg: string;
    scriptsFolderPlaceholder: string;
    vdfGeneratedSuccess: string;
    drmTlsErrorNote: string;
    drmTlsErrorRetryQuestion: string;
    betaBranchMsg: string;
    betaBranchPlaceholder: string;
    betaBranchValidationError: string;
}

export interface RegisteredGame {
    appId: string;
    name: string;
    inputExe?: string;
    outputExe?: string;
    flags?: string;
    buildScript?: string;
    installDir?: string;
}

export interface AppConfig {
    linkedUser?: string;
    language?: 'en' | 'es';
    games?: RegisteredGame[];
}

export interface DrmAnswers {
    user: string;
    appId: string;
    inputExe: string;
    outputExe: string;
    flags: string;
}

export interface BuildAnswers {
    user: string;
    buildScript: string;
    desc: string;
    preview: boolean;
}

export interface BothAnswers {
    user: string;
    appId: string;
    inputExe: string;
    outputExe: string;
    flags: string;
    buildScript: string;
}

export interface UpdateAnswers {
    user: string;
    appId: string;
    installDir: string;
    validate: boolean;
    beta: string;
    betaPassword: string;
}


export interface RawAnswers {
    user: string;
    commands: string;
}
