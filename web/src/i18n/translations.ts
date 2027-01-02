import type { GameMode, TaskProgressState } from '../types';

export type Lang = 'es' | 'en';

export const LANG_STORAGE_KEY = 'eft-quest-tracker-lang';

export interface Translations {
  appTitle: string;
  homeChooseTitle: string;
  homeChooseHint: string;
  homeRoutesHint: string;
  homeCardRoutes: string;
  homeCardPvp: string;
  homeCardSeasonal: string;
  homeCardPerks: string;
  homeCardGoals: string;
  homeCardAdmin: string;
  homeCardTagRoutes: string;
  homeCardTagRegular: string;
  homeCardTagSeasonal: string;
  homeCardTagPerks: string;
  homeCardTagGoals: string;
  homeCardTagAdmin: string;
  homeAdminCodePublic: string;
  homeAdminCodeMv: string;
  homePerksHint: string;
  homeGoalsHint: string;
  goalsTitle: string;
  goalsHint: string;
  goalsColor: string;
  goalsClear: string;
  goalsOpenPvp: string;
  goalsOpenSeason: string;
  goalsModeLabel: string;
  goalsOpenMissions: (mode: string) => string;
  goalsTasksCount: (count: number) => string;
  goalsTreesTitle: string;
  goalsNoSelection: string;
  goalsNoTasks: string;
  goalsProgress: (completed: number, total: number) => string;
  goalsTreeHint: string;
  goalsZoomControls: string;
  goalsZoomIn: string;
  goalsZoomOut: string;
  goalsZoomReset: string;
  goalsZoomHint: string;
  goalsDeepGoalsTitle: string;
  goalsRewardFilterTitle: string;
  goalsRewardFilterHint: string;
  goalsRewardCategoryAll: string;
  goalsRewardCategoryCases: string;
  goalsRewardCategorySecure: string;
  goalsRewardSearchPlaceholder: string;
  goalsRewardNoResults: string;
  goalsRewardResultsCount: (count: number) => string;
  goalsRewardAdd: string;
  goalsRewardSelected: string;
  goalsRewardGoalDescription: (rewards: string) => string;
  goalsRewardUnavailable: string;
  goalsNodeModalTitle: string;
  goalsViewRequirementTree: string;
  goalsNodeUnavailable: string;
  calcPerksTitle: string;
  calcPerksHint: string;
  calcPerksSummaryLabel: string;
  calcPerksNegatives: string;
  calcPerksPositives: string;
  calcPerksBalance: string;
  calcPerksSelected: string;
  calcPerksValid: string;
  calcPerksInvalid: string;
  calcPerksClear: string;
  calcPerksNegHint: string;
  calcPerksPosHint: string;
  calcPerksAchievements: string;
  calcPerksAchievementsHint: string;
  calcPerksAchievementsShow: string;
  calcPerksAchievementsHide: string;
  calcPerksAchievementBlocked: (names: string) => string;
  calcPerksAchievementSelected: string;
  calcPerksConflictBlocked: (names: string) => string;
  calcPerksAchievementsAvailable: string;
  calcPerksAchievementsNoneAvailable: string;
  seasonStartNoticeTitle: string;
  seasonStartNoticeBody: string;
  seasonStartNoticeSteamLabel: string;
  seasonStartNoticeSteamPath: string;
  seasonStartNoticeSteamOldPath: string;
  seasonStartNoticeBattlestateLabel: string;
  seasonStartNoticeBattlestatePath: string;
  seasonStartNoticeDontShowAgain: string;
  seasonStartNoticeClose: string;
  versionNewsTitle: string;
  versionNewsEmpty: string;
  homeBack: string;
  subtitle: (n: number) => string;
  loading: string;
  loadError: string;
  retry: string;
  incompleteTasksTitle: string;
  incompleteTasksBody: (count: number) => string;
  staleCacheNotice: string;
  staleCacheNoticeDetail: (detail: string) => string;
  searchPlaceholder: string;
  searchAllPlaceholder: string;
  allTraders: string;
  allMaps: string;
  allStatuses: string;
  statusAvailable: string;
  statusStarted: string;
  statusCompleted: string;
  statusLocked: string;
  playerLevel: string;
  playerLevelLogsHint: string;
  gameMode: string;
  gameModeLabel: Record<GameMode, string>;
  gameModeHint: Record<GameMode, string>;
  settings: string;
  traderLevels: string;
  traderLevelsHint: string;
  loyaltyShort: (n: number) => string;
  exportProgress: string;
  importProgress: string;
  refreshTasks: string;
  resetAll: string;
  progressCopied: string;
  pasteProgress: string;
  invalidJson: string;
  confirmReset: string;
  wipeAll: string;
  confirmWipeAll: string;
  headerAppMenu: string;
  logsPanelTitle: string;
  logsPanelManage: string;
  footerVisits: (n: number) => string;
  footerOnline: (n: number) => string;
  footerLastUpdate: string;
  footerLogout: string;
  feedbackButton: string;
  ucReportFooterButton: string;
  ucReportTitle: string;
  ucReportHint: string;
  ucReportMap: string;
  ucReportPlaceHint: string;
  ucReportMapMissing: string;
  ucReportLabel: string;
  ucReportLabelPlaceholder: string;
  ucReportImage: string;
  ucReportImageUpload: string;
  ucReportImageReplace: string;
  ucReportImageClear: string;
  ucReportImageError: string;
  ucReportNeedPin: string;
  ucReportNeedImage: string;
  ucReportSubmit: string;
  ucReportSending: string;
  ucReportSuccess: string;
  ucReportSessionError: string;
  ucReportNetworkError: string;
  ucReportSubmitError: string;
  adminDashboardTitle: string;
  adminNavDashboard: string;
  adminNavRoutes: string;
  adminReportsTitle: string;
  adminReportsHint: string;
  adminReportsFilter: string;
  adminReportsPending: string;
  adminReportsAccepted: string;
  adminReportsRejected: string;
  adminReportsRefresh: string;
  adminReportsDragHint: string;
  adminRefresh: string;
  adminForceSync: string;
  adminSyncing: string;
  adminReportsEmpty: string;
  adminReportsEmptyMap: string;
  adminReportsMapFilter: string;
  adminReportsAllMaps: string;
  adminReportsMarkersLegend: string;
  adminReportsSelect: string;
  adminReportsAccept: string;
  adminReportsReject: string;
  adminReportsNav: string;
  feedbackTitle: string;
  feedbackFieldTitle: string;
  feedbackFieldTitlePlaceholder: string;
  feedbackFieldMessage: string;
  feedbackFieldMessagePlaceholder: string;
  feedbackAttachments: string;
  feedbackAttachmentsHint: string;
  feedbackUpload: string;
  feedbackRemoveImage: string;
  feedbackImageError: string;
  feedbackRequired: string;
  feedbackSend: string;
  feedbackSending: string;
  feedbackSendError: string;
  feedbackSuccess: string;
  feedbackCancel: string;
  feedbackClose: string;
  noTasksFilter: string;
  noActiveTasks: string;
  noCompletedTasks: string;
  selectTask: string;
  tabAll: string;
  tabActive: string;
  tabCompleted: string;
  tabRoutes: string;
  tabStory: string;
  tabSideQuest: string;
  tabAllQuests: string;
  routesTitle: string;
  routesHint: string;
  routesOpenMap: string;
  routesBackToMaps: string;
  routesDrawHint: string;
  routesPointColor: string;
  routesCustomColor: string;
  routesPlayerNamePlaceholder: string;
  routesPoints: (n: number) => string;
  routesPointLabel: (n: number) => string;
  routesNoPoints: string;
  routesUndo: string;
  routesClear: string;
  routesConfirmClear: string;
  routesRemovePoint: string;
  routesRemoveArrow: string;
  routesArrows: (n: number) => string;
  routesArrowsSection: string;
  routesArrowLabel: (n: number) => string;
  routesNoArrows: string;
  routesDrawArrow: string;
  routesDrawArrowActive: string;
  routesDrawArrowCancel: string;
  routesDrawArrowHint: string;
  routesPointLabelPlaceholder: string;
  routesFixedSection: string;
  routesPersonalSection: string;
  routesFixedPoints: (n: number) => string;
  routesFixedTotal: (n: number) => string;
  routesFixedHint: string;
  routesNoFixedPoints: string;
  routesFixedLoading: string;
  routesFixedLoadError: string;
  routesHideFixedPoints: string;
  routesShowFixedPoints: string;
  routesFixedLayers: string;
  routesShowLayer: (name: string) => string;
  routesHideLayer: (name: string) => string;
  routesPmcSpawns: string;
  routesPmcSpawnTooltip: string;
  routesUntarControl: string;
  routesUntarSpawnTooltip: string;
  routesExtractPmc: string;
  routesExtractScav: string;
  routesExtractShared: string;
  routesExtractTooltipHint: string;
  adminRoutesTitle: string;
  adminRoutesHint: string;
  adminRoutesImportMarkers: string;
  adminRoutesImportingMarkers: string;
  adminRoutesMarkersImported: (count: number) => string;
  routeEnvironmentRegular: string;
  routeEnvironmentSeasonal: string;
  routeEnvironmentHint: string;
  adminLoginTitle: string;
  adminTokenLabel: string;
  adminTokenPlaceholder: string;
  adminLogin: string;
  adminLogout: string;
  adminBackToDashboard: string;
  adminLoginError: string;
  adminDrawHint: string;
  adminPointLabel: string;
  adminPointLabelPlaceholder: string;
  adminPointImage: string;
  adminPointImageHint: string;
  adminPointImageUpload: string;
  adminPointImageClear: string;
  adminPointImageError: string;
  routesPointImageModal: string;
  adminMarkerType: string;
  adminMarkerTypeDefault: string;
  adminMarkerTypeUcDocument: string;
  adminMarkerTypeUcDocumentHint: string;
  adminMarkerTypeFloor: (floor: string) => string;
  adminUcDocumentLabelPlaceholder: string;
  adminSaveLabel: string;
  adminWorking: string;
  adminDeletePoint: string;
  allChapters: string;
  searchStoryPlaceholder: string;
  selectStoryNode: string;
  storyNodeKind: string;
  storyItems: string;
  storyNodeType: Record<'default' | 'optional' | 'choice', string>;
  storyApiTasksTitle: string;
  storyLightkeeperTitle: string;
  language: string;
  /** Enlace al panel /admin (solo sesión ADMIN_TOKEN). */
  openAdminPanel: string;
  viewMode: string;
  viewModeNormal: string;
  viewModeCompact: string;
  viewModeTable: string;
  tableColName: string;
  tableColTrader: string;
  tableColMap: string;
  tableColItems: string;
  tableColActions: string;
  tableSectionActive: string;
  tableSectionAvailable: string;
  tableSectionCompleted: string;
  tableSectionLocked: (n: number) => string;
  tableNoTasks: string;
  kappa: string;
  requires: string;
  levelShort: (n: number) => string;
  start: string;
  complete: string;
  reset: string;
  markStarted: string;
  markCompleted: string;
  resetProgress: string;
  lockedHint: string;
  minLevel: string;
  faction: string;
  kappaRequired: string;
  prerequisiteFor: (n: number) => string;
  goalBadge: string;
  viewWiki: string;
  viewWikiOn: string;
  prevQuests: string;
  traderReqs: string;
  requiredKeys: string;
  objectives: string;
  objectiveDone: string;
  objectivePending: string;
  rewards: string;
  reputation: string;
  level: string;
  optional: string;
  anyMap: string;
  anyItem: string;
  activeByMap: (n: number) => string;
  completedByMap: (n: number) => string;
  viewMap: string;
  viewMapOnTarkovDev: string;
  mapMarkersTitle: (n: number) => string;
  mapMarkersNoLocation: (n: number) => string;
  mapPlaceSelectHint: string;
  mapPlaceClickHint: string;
  mapPlaceBanner: (taskName: string) => string;
  mapPlaceCancel: string;
  mapRoutePointsEditHint: string;
  mapCollapsePanel: string;
  mapExpandPanel: string;
  taskDetailMapLocations: string;
  taskDetailMapMarkerCount: (count: number) => string;
  taskDetailOpenMap: string;
  mapMarkerManual: string;
  mapClearCustomMarker: string;
  close: string;
  dataSource: string;
  dataSourceLocal: string;
  dataSourceLogs: string;
  dataSourceLogsUnsupportedTitle: string;
  logsConnect: string;
  logsReconnect: string;
  logsChangeFolder: string;
  logsRefreshFolder: string;
  logsSnapshotHint: string;
  logsDisconnect: string;
  logsConnecting: string;
  logsNeedsPermission: string;
  logsSyncedAt: (time: string) => string;
  logsErrorPrefix: string;
  logsNoSessionsFoundError: string;
  logsRetry: string;
  logsPathHint: string;
  logsStats: (sessions: number, totalSessions: number, tasks: number, version: string | null) => string;
  logsNoEventsHint: string;
  logsNoNotificationFilesHint: string;
  logStateDetected: (state: string) => string;
  logStateNotDetected: string;
  logLockedHint: string;
  logsUnmatchedIds: (n: number) => string;
  logsUnmatchedStatus: (completed: number, started: number, failed: number) => string;
  logsUnmatchedTitle: (n: number) => string;
  logsUnmatchedBody: string;
  logsUnmatchedOk: string;
  logsWipeStartTitle: string;
  logsWipeStartAuto: string;
  logsWipeStartAll: string;
  logsWipeStartOption: (date: string, version: string) => string;
  logsWipeStartAutoTag: string;
  logsProfilesTitle: string;
  logsProfilesHint: string;
  logsProfileRegular: string;
  logsProfileSeasonal: string;
  logsProfileUnassigned: string;
  logsProfileActive: string;
  logsProfileNeedsAssign: string;
  state: Record<TaskProgressState, string>;
}

export const translations: Record<Lang, Translations> = {
  es: {
    appTitle: 'Escape From Gorditos',
    homeChooseTitle: 'Elige cómo usar la app',
    homeChooseHint: 'Selecciona un modo para empezar. Puedes volver aquí desde el logo.',
    homeRoutesHint: 'Dibuja y consulta rutas en los mapas, con puntos fijos compartidos.',
    homeCardRoutes: 'Routes Zone',
    homeCardPvp: 'PvP Zone',
    homeCardSeasonal: 'PvP Season',
    homeCardPerks: 'Calc Perks',
    homeCardGoals: 'Objetivos',
    homeCardAdmin: 'Admin',
    homeCardTagRoutes: 'MAPS',
    homeCardTagRegular: 'REGULAR',
    homeCardTagSeasonal: 'SEASONAL',
    homeCardTagPerks: 'PERKS',
    homeCardTagGoals: 'GOALS',
    homeCardTagAdmin: 'PANEL',
    homeAdminCodePublic: 'Código PUBLIC',
    homeAdminCodeMv: 'Código MV',
    homePerksHint: 'Calcula el balance de perks positivos y negativos de Untar Control.',
    homeGoalsHint: 'Selecciona objetivos y resalta las misiones necesarias en PVP y Season.',
    goalsTitle: 'Objetivos',
    goalsHint:
      'Elige uno o varios objetivos y un color. Las misiones necesarias se marcarán con ese color en las vistas de misiones PVP y Season.',
    goalsColor: 'Color',
    goalsClear: 'Limpiar objetivos',
    goalsOpenPvp: 'Ir a misiones PVP',
    goalsOpenSeason: 'Ir a misiones Season',
    goalsModeLabel: 'Modo de juego',
    goalsOpenMissions: (mode) => `Ir a misiones ${mode}`,
    goalsTasksCount: (count) => `${count} misiones`,
    goalsTreesTitle: 'Árboles de objetivos',
    goalsNoSelection: 'Selecciona un objetivo o una misión de recompensas de la izquierda para ver su árbol de requisitos.',
    goalsNoTasks: 'No se han encontrado las misiones de este objetivo en el modo actual.',
    goalsProgress: (completed, total) => `${completed} / ${total} completadas`,
    goalsTreeHint:
      'Las misiones anidadas son requisitos previos: completa primero las inferiores hasta llegar al objetivo. Las líneas discontinuas son alternativas (no todas son necesarias).',
    goalsZoomControls: 'Controles de zoom del árbol',
    goalsZoomIn: 'Acercar',
    goalsZoomOut: 'Alejar',
    goalsZoomReset: 'Restablecer zoom',
    goalsZoomHint: 'Arrastra para mover · Ctrl + rueda para hacer zoom',
    goalsDeepGoalsTitle: 'Deep Goals',
    goalsRewardFilterTitle: 'Recompensas relevantes',
    goalsRewardFilterHint:
      'Filtra misiones por recompensas útiles (cases, contenedores, THICC, médicos, injectores…). Selecciona una para añadirla como objetivo.',
    goalsRewardCategoryAll: 'Todas',
    goalsRewardCategoryCases: 'Cases y contenedores',
    goalsRewardCategorySecure: 'Deep Goals',
    goalsRewardSearchPlaceholder: 'Buscar recompensa o misión (ej. THICC, médico, injector)…',
    goalsRewardNoResults: 'No hay recompensas relevantes que coincidan con el filtro en este modo.',
    goalsRewardResultsCount: (count) => `${count} misiones con recompensa`,
    goalsRewardAdd: 'Añadir objetivo',
    goalsRewardSelected: 'Objetivo añadido',
    goalsRewardGoalDescription: (rewards) => `Recompensa: ${rewards}`,
    goalsRewardUnavailable: 'Misión no disponible en este modo',
    goalsNodeModalTitle: 'Información de la misión',
    goalsViewRequirementTree: 'Ver árbol de requisitos',
    goalsNodeUnavailable:
      'No hay información detallada de esta misión disponible en la API para este modo.',
    calcPerksTitle: 'Calc Perks',
    calcPerksHint:
      'Selecciona perks negativos y positivos para calcular tu balance. Los negativos suman puntos; los positivos restan.',
    calcPerksSummaryLabel: 'Resumen de balance de perks',
    calcPerksNegatives: 'Perks negativos',
    calcPerksPositives: 'Perks positivos',
    calcPerksBalance: 'Balance',
    calcPerksSelected: 'seleccionados',
    calcPerksValid: 'Válido',
    calcPerksInvalid: 'Inválido',
    calcPerksClear: 'Limpiar selección',
    calcPerksNegHint: 'Te penalizan y suman puntos.',
    calcPerksPosHint: 'Te benefician y restan puntos.',
    calcPerksAchievements: 'Logros',
    calcPerksAchievementsHint:
      'Pulsa un logro para planificarlo y añadir automáticamente los perks necesarios; vuelve a pulsarlo para deseleccionarlo. Los logros en gris están bloqueados por tu selección actual.',
    calcPerksAchievementsShow: 'Mostrar logros',
    calcPerksAchievementsHide: 'Ocultar logros',
    calcPerksAchievementBlocked: (names) => `Bloqueado por: ${names}`,
    calcPerksAchievementSelected: 'Seleccionado',
    calcPerksConflictBlocked: (names) => `Incompatible con: ${names}`,
    calcPerksAchievementsAvailable: 'Logros que puedes conseguir con esta configuración',
    calcPerksAchievementsNoneAvailable: 'Ninguno con la selección actual.',
    seasonStartNoticeTitle: 'Antes de empezar la season',
    seasonStartNoticeBody:
      'Los gorditos recomendamos que vacies tu carpeta de logs antes de comenzar a jugar la season, para evitar problemas de rastreamiento de misiones. La ruta por defecto es:',
    seasonStartNoticeSteamLabel: 'Steam',
    seasonStartNoticeSteamPath: '...\\steamapps\\common\\Escape From Tarkov\\Logs',
    seasonStartNoticeSteamOldPath:
      'Versiones antiguas: ...\\Escape From Tarkov\\build\\Logs',
    seasonStartNoticeBattlestateLabel: 'Battlestate Launcher',
    seasonStartNoticeBattlestatePath: '...\\Battlestate Games\\EFT\\Logs',
    seasonStartNoticeDontShowAgain: 'No volver a mostrar este aviso',
    seasonStartNoticeClose: 'Entendido',
    versionNewsTitle: 'Novedades de versión',
    versionNewsEmpty: 'Sin novedades registradas para esta versión.',
    homeBack: 'Inicio',
    subtitle: (n) => `Tracker de misiones · ${n} quests · datos de tarkov.dev`,
    loading: 'Cargando misiones desde tarkov.dev…',
    loadError: 'Error al cargar',
    retry: 'Reintentar',
    incompleteTasksTitle: 'Lista de misiones incompleta',
    incompleteTasksBody: (count) =>
      `La API de tarkov.dev ha devuelto solo ${count} misión(es) en vez de las varias centenas habituales. `
      + 'Esto es un problema temporal del servicio de tarkov.dev (o de tu conexión con él), no del lector de logs '
      + 'ni de tus misiones: con una lista tan incompleta, ninguna misión detectada en los logs (ni en modo Local) '
      + 'puede emparejarse correctamente, así que no se muestra nada. Reintenta en un momento.',
    staleCacheNotice:
      'Ni GraphQL ni json.tarkov.dev respondieron: mostrando misiones offline empaquetadas.',
    staleCacheNoticeDetail: (detail) => `Detalle: ${detail}`,
    searchPlaceholder: 'Buscar misión o comerciante…',
    searchAllPlaceholder: 'Buscar por nombre o descripción…',
    allTraders: 'Todos los comerciantes',
    allMaps: 'Todos los mapas',
    allStatuses: 'Todos los estados',
    statusAvailable: 'Disponibles',
    statusStarted: 'En curso',
    statusCompleted: 'Completadas',
    statusLocked: 'Bloqueadas',
    playerLevel: 'Nivel PJ',
    playerLevelLogsHint:
      'En modo Logs el nivel se calcula solo: el mayor nivel exigido por tus misiones activas o completadas.',
    gameMode: 'Modo de juego',
    gameModeLabel: {
      regular: 'PvP',
      pve: 'PvE',
      seasonal: 'Seasonal',
    },
    gameModeHint: {
      regular: 'Personaje permanente de la zona PvP',
      pve: 'Personaje permanente de la zona PvE',
      seasonal: 'Personaje de temporada (progreso independiente; se resetea con cada temporada)',
    },
    settings: 'Ajustes',
    traderLevels: 'Loyalty Level de comerciantes',
    traderLevelsHint:
      'Se calcula solo: si tienes una misión activa o completada que exige cierto LL, ese valor se usa como mínimo. Puedes subirlo a mano si hace falta.',
    loyaltyShort: (n) => `LL${n}`,
    exportProgress: 'Exportar progreso',
    importProgress: 'Importar progreso',
    refreshTasks: 'Actualizar misiones',
    resetAll: 'Resetear todo',
    progressCopied: 'Progreso copiado al portapapeles',
    pasteProgress: 'Pega el JSON de progreso exportado:',
    invalidJson: 'JSON inválido',
    confirmReset: '¿Borrar todo el progreso?',
    wipeAll: 'Wipe All',
    headerAppMenu: 'Menú de la app',
    logsPanelTitle: 'Sincronización de logs',
    logsPanelManage: 'Gestionar logs',
    confirmWipeAll:
      'Se borrarán todos los datos guardados en el navegador (progreso de misiones, campaña Story, idioma, etc.). Esta acción no se puede deshacer.\n\n¿Continuar?',
    footerVisits: (n) => `${n.toLocaleString('es-ES')} visita${n === 1 ? '' : 's'} única${n === 1 ? '' : 's'}`,
    footerOnline: (n) => `${n.toLocaleString('es-ES')} en línea`,
    footerLastUpdate: 'Última actualización',
    footerLogout: 'Salir',
    feedbackButton: 'Reportar/Feedback',
    ucReportFooterButton: 'Reportar documento UC',
    ucReportTitle: 'Nuevo documento UC',
    ucReportHint:
      'Elige un mapa, coloca el marcador, adjunta una captura y envíalo. Un admin lo revisará antes de publicarlo.',
    ucReportMap: 'Mapa',
    ucReportPlaceHint: 'Haz clic en el mapa para colocar el marcador',
    ucReportMapMissing: 'No hay imagen disponible para este mapa.',
    ucReportLabel: 'Etiqueta (opcional)',
    ucReportLabelPlaceholder: 'Ej. 212 ROOM',
    ucReportImage: 'Imagen del documento',
    ucReportImageUpload: 'Subir imagen',
    ucReportImageReplace: 'Cambiar imagen',
    ucReportImageClear: 'Quitar imagen',
    ucReportImageError: 'No se pudo procesar la imagen.',
    ucReportNeedPin: 'Coloca un marcador en el mapa.',
    ucReportNeedImage: 'Adjunta una imagen del documento.',
    ucReportSubmit: 'Enviar',
    ucReportSending: 'Enviando…',
    ucReportSuccess: 'Enviado. El admin lo revisará en Reportes.',
    ucReportSessionError: 'Sesión no válida. Vuelve a iniciar sesión.',
    ucReportNetworkError: 'Error de red. Inténtalo de nuevo.',
    ucReportSubmitError: 'No se pudo enviar el reporte.',
    adminDashboardTitle: 'Panel de administración',
    adminNavDashboard: 'Panel',
    adminNavRoutes: 'Rutas fijas',
    adminReportsTitle: 'Reportes',
    adminReportsHint: 'Propuestas de Documentos UC enviadas por usuarios.',
    adminReportsFilter: 'Estado del reporte',
    adminReportsPending: 'Pendientes',
    adminReportsAccepted: 'Aceptados',
    adminReportsRejected: 'Rechazados',
    adminReportsRefresh: 'Actualizar',
    adminReportsDragHint: 'Arrastra el marcador para reubicarlo antes de aceptar',
    adminRefresh: 'Actualizar',
    adminForceSync: 'Forzar sync',
    adminSyncing: 'Sincronizando…',
    adminReportsEmpty: 'No hay reportes en este estado.',
    adminReportsEmptyMap: 'No hay reportes en este mapa.',
    adminReportsMapFilter: 'Filtrar por mapa',
    adminReportsAllMaps: 'Todos los mapas',
    adminReportsMarkersLegend: 'Marcadores actuales',
    adminReportsSelect: 'Selecciona un reporte de la lista.',
    adminReportsAccept: 'Aceptar',
    adminReportsReject: 'Rechazar',
    adminReportsNav: 'Reportes',
    feedbackTitle: 'Reportar / Feedback',
    feedbackFieldTitle: 'Título',
    feedbackFieldTitlePlaceholder: 'Resumen breve',
    feedbackFieldMessage: 'Mensaje',
    feedbackFieldMessagePlaceholder: 'Describe el problema o la idea…',
    feedbackAttachments: 'Capturas',
    feedbackAttachmentsHint: 'Pega una captura (Ctrl+V) o sube imágenes desde tu ordenador.',
    feedbackUpload: 'Subir imagen',
    feedbackRemoveImage: 'Quitar imagen',
    feedbackImageError: 'No se pudo procesar la imagen.',
    feedbackRequired: 'Título y mensaje son obligatorios.',
    feedbackSend: 'Enviar',
    feedbackSending: 'Enviando…',
    feedbackSendError: 'No se pudo enviar. Inténtalo de nuevo.',
    feedbackSuccess: 'Gracias. Tu mensaje se ha enviado.',
    feedbackCancel: 'Cancelar',
    feedbackClose: 'Cerrar',
    noTasksFilter: 'No hay misiones con estos filtros.',
    noActiveTasks: 'No tienes misiones en curso.',
    noCompletedTasks: 'No tienes misiones completadas.',
    selectTask: 'Selecciona una misión para ver los detalles',
    tabAll: 'Todas',
    tabActive: 'Activas',
    tabCompleted: 'Completadas',
    tabRoutes: 'Rutas',
    tabStory: 'Story',
    tabSideQuest: 'Side Quest',
    tabAllQuests: 'Misiones',
    routesTitle: 'Rutas en el mapa',
    routesHint:
      'Dibuja puntos de ruta sobre cualquier mapa de Tarkov. Independiente de las misiones: solo para planear recorridos.',
    routesOpenMap: 'Abrir mapa',
    routesBackToMaps: 'Todos los mapas',
    routesDrawHint:
      'Elige un color y haz clic en el mapa para añadir puntos. Arrastra el mapa con zoom; usa «Crear flecha» para dibujar una. Arrastra un pin para moverlo; clic en pin/flecha para eliminar.',
    routesPointColor: 'Color del jugador',
    routesCustomColor: 'Personalizado',
    routesPlayerNamePlaceholder: 'Nombre del jugador',
    routesPoints: (n) => `${n} punto${n === 1 ? '' : 's'}`,
    routesPointLabel: (n) => `Punto ${n}`,
    routesNoPoints: 'Aún no hay puntos en este mapa.',
    routesUndo: 'Deshacer',
    routesClear: 'Borrar ruta',
    routesConfirmClear: '¿Borrar todos los puntos de este mapa?',
    routesRemovePoint: 'Eliminar punto',
    routesRemoveArrow: 'Eliminar flecha',
    routesArrows: (n) => `${n} flecha${n === 1 ? '' : 's'}`,
    routesArrowsSection: 'Flechas',
    routesArrowLabel: (n) => `Flecha ${n}`,
    routesNoArrows: 'Sin flechas en este mapa.',
    routesDrawArrow: 'Crear flecha',
    routesDrawArrowActive: 'Dibujando flecha…',
    routesDrawArrowCancel: 'Cancelar flecha',
    routesDrawArrowHint: 'Arrastra en el mapa para dibujar la flecha. Al soltar se guarda y vuelve el pan.',
    routesPointLabelPlaceholder: 'Marker',
    routesFixedSection: 'Puntos fijos',
    routesPersonalSection: 'Tus puntos',
    routesFixedPoints: (n) => `${n} fijo${n === 1 ? '' : 's'}`,
    routesFixedTotal: (n) => `Total: ${n} marcador${n === 1 ? '' : 'es'}`,
    routesFixedHint: 'Los puntos fijos los define el administrador y son visibles para todos.',
    routesNoFixedPoints: 'No hay puntos fijos en este mapa.',
    routesFixedLoading: 'Cargando puntos fijos…',
    routesFixedLoadError: 'No se pudieron cargar los puntos fijos.',
    routesHideFixedPoints: 'Ocultar puntos fijos',
    routesShowFixedPoints: 'Mostrar puntos fijos',
    routesFixedLayers: 'Capas del mapa',
    routesShowLayer: (name) => `Mostrar ${name}`,
    routesHideLayer: (name) => `Ocultar ${name}`,
    routesPmcSpawns: 'Spawns PMC',
    routesPmcSpawnTooltip: 'Punto de spawn PMC',
    routesUntarControl: 'UNTAR Control',
    routesUntarSpawnTooltip: 'Punto UNTAR',
    routesExtractPmc: 'Extractos PMC',
    routesExtractScav: 'Extractos Scav',
    routesExtractShared: 'Extracto compartido',
    routesExtractTooltipHint: 'Salida del mapa',
    adminRoutesTitle: 'Admin · Puntos fijos de rutas',
    adminRoutesHint: 'Crea y edita puntos compartidos. Se guardan en el servidor (Turso).',
    adminRoutesImportMarkers: 'Actualizar marcadores',
    adminRoutesImportingMarkers: 'Actualizando marcadores…',
    adminRoutesMarkersImported: (count) =>
      `${count} nueva(s) propuesta(s) pendiente(s) de revisar en Reportes.`,
    routeEnvironmentRegular: 'PVP Zone',
    routeEnvironmentSeasonal: 'Seasonal / Routes',
    routeEnvironmentHint: 'PVP Zone y Seasonal tienen mapas independientes. Routes comparte datos con Seasonal.',
    adminLoginTitle: 'Acceso admin',
    adminTokenLabel: 'Token de administración',
    adminTokenPlaceholder: 'ADMIN_TOKEN',
    adminLogin: 'Entrar',
    adminLogout: 'Salir',
    adminBackToDashboard: 'Panel admin',
    adminLoginError: 'Token incorrecto o API no disponible.',
    adminDrawHint: 'Elige un color y haz clic en el mapa para crear un punto fijo. Arrastra un pin para moverlo; clic para eliminarlo.',
    adminPointLabel: 'Etiqueta',
    adminPointLabelPlaceholder: 'Nombre del punto (opcional)',
    adminPointImage: 'Imagen',
    adminPointImageHint: 'Se muestra al pasar el ratón; clic en el punto para verla en grande.',
    adminPointImageUpload: 'Subir imagen',
    adminPointImageClear: 'Quitar imagen',
    adminPointImageError: 'No se pudo procesar la imagen. Prueba con otra más ligera.',
    routesPointImageModal: 'Imagen del punto',
    adminMarkerType: 'Tipo de marcador',
    adminMarkerTypeDefault: 'Normal',
    adminMarkerTypeUcDocument: 'Documento UC',
    adminMarkerTypeFloor: (floor) => `Piso ${floor}`,
    adminMarkerTypeUcDocumentHint:
      'Pin UC azul con etiqueta opcional. El texto se muestra encima de la imagen al pasar el ratón o al abrirla.',
    adminUcDocumentLabelPlaceholder: '212 ROOM',
    adminSaveLabel: 'Guardar etiqueta',
    adminWorking: 'Guardando…',
    adminDeletePoint: 'Eliminar punto fijo',
    allChapters: 'Todos los capítulos',
    searchStoryPlaceholder: 'Buscar objetivo o capítulo…',
    selectStoryNode: 'Selecciona un objetivo de la campaña Story',
    storyNodeKind: 'Tipo',
    storyItems: 'Objetivos / ítems',
    storyNodeType: {
      default: 'Principal',
      optional: 'Opcional',
      choice: 'Elección',
    },
    storyApiTasksTitle: 'Misiones de tarkov.dev (Lightkeeper / Labyrinth)',
    storyLightkeeperTitle: 'Lightkeeper (tarkov.dev)',
    language: 'Idioma',
    openAdminPanel: 'Admin',
    viewMode: 'Vista',
    viewModeNormal: 'Normal',
    viewModeCompact: 'Compacto',
    viewModeTable: 'Tabla',
    tableColName: 'Misión',
    tableColTrader: 'Comerciante',
    tableColMap: 'Mapa',
    tableColItems: 'Ítems clave',
    tableColActions: 'Acciones',
    tableSectionActive: 'Activas',
    tableSectionAvailable: 'Disponibles',
    tableSectionCompleted: 'Completadas',
    tableSectionLocked: (n) => `Bloqueadas / fallidas (${n})`,
    tableNoTasks: 'Sin misiones en esta sección.',
    kappa: 'Kappa',
    requires: 'Requiere:',
    levelShort: (n) => `Niv. ${n}`,
    start: 'Iniciar',
    complete: 'Completar',
    reset: 'Reiniciar',
    markStarted: 'Marcar como iniciada',
    markCompleted: 'Marcar como completada',
    resetProgress: 'Reiniciar progreso',
    lockedHint: 'Completa los requisitos (Loyalty Level del comerciante, nivel PJ y misiones previas) para desbloquear esta misión.',
    minLevel: 'Nivel mín.',
    faction: 'Facción',
    kappaRequired: 'Requerida para Kappa',
    prerequisiteFor: (n) => (n === 1 ? 'Requisito de 1 misión' : `Requisito de ${n} misiones`),
    goalBadge: 'Goal',
    viewWiki: 'Ver en Wiki',
    viewWikiOn: 'Ver en',
    prevQuests: 'Misiones previas',
    traderReqs: 'Requisitos de comerciante',
    requiredKeys: 'Llaves necesarias',
    objectives: 'Objetivos',
    objectiveDone: 'Objetivo completado',
    objectivePending: 'Marcar objetivo como completado',
    rewards: 'Recompensas',
    reputation: 'reputación',
    level: 'nivel',
    optional: 'opcional',
    anyMap: 'Cualquier mapa',
    anyItem: 'Cualquier ítem',
    activeByMap: (n) => `${n} en curso`,
    completedByMap: (n) => `${n} completada${n === 1 ? '' : 's'}`,
    viewMap: 'Map',
    viewMapOnTarkovDev: 'Ver en tarkov.dev →',
    mapMarkersTitle: (n) => `${n} ubicación${n === 1 ? '' : 'es'} en el mapa`,
    mapMarkersNoLocation: (n) =>
      `${n} misión${n === 1 ? '' : 'es'} sin ubicación exacta en el mapa`,
    mapPlaceSelectHint: 'Selecciona una misión y haz clic en el mapa para colocarla.',
    mapPlaceClickHint: 'Clic en el mapa para colocar',
    mapPlaceBanner: (name) => `Coloca «${name}» en el mapa`,
    mapPlaceCancel: 'Cancelar',
    mapRoutePointsEditHint:
      'Clic en el mapa para añadir un punto. Clic en un pin para eliminarlo. Con zoom, arrastra para panear.',
    mapCollapsePanel: 'Ocultar panel',
    mapExpandPanel: 'Mostrar panel',
    taskDetailMapLocations: 'Ubicaciones en el mapa',
    taskDetailMapMarkerCount: (count) =>
      count === 1 ? '1 ubicación' : `${count} ubicaciones`,
    taskDetailOpenMap: 'Abrir mapa',
    mapMarkerManual: 'Ubicación manual',
    mapClearCustomMarker: 'Quitar ubicación manual',
    close: 'Cerrar',
    dataSource: 'Fuente de datos',
    dataSourceLocal: 'Local',
    dataSourceLogs: 'Logs',
    dataSourceLogsUnsupportedTitle: 'Tu navegador no permite elegir carpetas',
    logsConnect: 'Conectar carpeta de Logs',
    logsReconnect: 'Reconectar',
    logsChangeFolder: 'Cambiar carpeta',
    logsRefreshFolder: 'Actualizar (volver a elegir la carpeta)',
    logsSnapshotHint:
      'En este navegador la carpeta se lee como una instantánea. Para ver misiones nuevas, vuelve a elegir la carpeta Logs.',
    logsDisconnect: 'Desconectar',
    logsConnecting: 'Conectando…',
    logsNeedsPermission: 'Se requiere permiso de acceso a la carpeta',
    logsSyncedAt: (time) => `Sincronizado · ${time}`,
    logsErrorPrefix: 'Error de sincronización',
    logsNoSessionsFoundError:
      'La carpeta seleccionada no contiene ninguna subcarpeta de sesión "log_AAAA.MM.DD_H-mm-ss…". '
      + 'Probablemente no es la carpeta "Logs" correcta: revisa que hayas entrado dentro de ella '
      + '(no en una carpeta padre ni en una subcarpeta de sesión concreta) y elige otra carpeta.',
    logsRetry: 'Reintentar',
    logsPathHint:
      'Ruta habitual de los Logs de Tarkov:\n\n'
      + '• Steam: ...\\steamapps\\common\\Escape From Tarkov\\Logs\n'
      + '  (en versiones antiguas: ...\\Escape From Tarkov\\build\\Logs)\n'
      + '• Launcher BSG: ...\\Battlestate Games\\EFT\\Logs\n\n'
      + 'La forma más fiable de encontrarla: ábrela desde el launcher del juego → menú del perfil → Logs.\n'
      + 'Selecciona la carpeta "Logs" en sí (la que contiene subcarpetas "log_AAAA.MM.DD_H-mm-ss…"), no una subcarpeta de sesión concreta.',
    logsStats: (sessions, totalSessions, tasks, version) => {
      const sessionsPart = totalSessions > sessions
        ? `${sessions}/${totalSessions} sesiones de la temporada actual`
        : `${sessions} sesión(es)`;
      const versionPart = version ? ` (v${version})` : '';
      return `${sessionsPart}${versionPart} · ${tasks} misión(es) detectada(s)`;
    },
    logsNoEventsHint:
      'No se ha encontrado ningún evento de misión en los logs. Comprueba que has seleccionado la carpeta '
      + '"Logs" correcta (la que contiene subcarpetas "log_AAAA.MM.DD_H-mm-ss…") y que dentro de cada una '
      + 'existe un archivo "notifications.log". Ten en cuenta que el juego solo conserva un número limitado '
      + 'de sesiones recientes: el progreso de partidas ya purgadas no se puede recuperar de los logs.',
    logsNoNotificationFilesHint:
      'Se encontraron carpetas de sesión, pero no se pudo leer ningún notifications.log. '
      + 'Vuelve a elegir la carpeta Logs; si el juego está abierto, cierra la sesión o el cliente '
      + 'para que el navegador pueda leer esos archivos.',
    logStateDetected: (state) => `Detectado en logs: ${state}`,
    logStateNotDetected: 'No detectado en los logs (misión anterior a las sesiones guardadas). El progreso solo se actualiza con eventos del juego.',
    logLockedHint: 'Detectado en los logs: el estado lo controla el juego, no editable.',
    logsUnmatchedIds: (n) => `${n} ID(s) de misión sin coincidencia`,
    logsUnmatchedStatus: (completed, started, failed) => {
      const parts: string[] = [];
      if (completed > 0) parts.push(`${completed} completada${completed === 1 ? '' : 's'}`);
      if (started > 0) parts.push(`${started} en curso`);
      if (failed > 0) parts.push(`${failed} fallida${failed === 1 ? '' : 's'}`);
      return parts.length > 0 ? parts.join(' · ') : 'Sin estado conocido';
    },
    logsUnmatchedTitle: (n) =>
      `${n} misión(es) en los logs sin coincidencia en la lista actual`,
    logsUnmatchedBody:
      'Aparecen en tus logs pero no en las misiones cargadas (modo de juego distinto, lista incompleta o IDs desconocidos).',
    logsUnmatchedOk: 'No afecta a las misiones que sí se han emparejado correctamente.',
    logsWipeStartTitle: 'Inicio de temporada',
    logsWipeStartAuto: 'Automático (última versión detectada)',
    logsWipeStartAll: 'Usar todo el historial (sin filtrar)',
    logsWipeStartOption: (date, version) => `Desde ${date} · v${version}`,
    logsWipeStartAutoTag: ' (auto)',
    logsProfilesTitle: 'Perfiles PMC (logs)',
    logsProfilesHint:
      'Seasonal y PVP Regular usan ProfileId distintos. Asigna cada perfil al modo correcto; '
      + 'al conectar Logs en un modo sin perfil, se enlaza automáticamente el último visto.',
    logsProfileRegular: 'PVP Zone',
    logsProfileSeasonal: 'Seasonal',
    logsProfileUnassigned: 'Sin asignar',
    logsProfileActive: 'activo',
    logsProfileNeedsAssign: 'Hay perfiles sin asignar. Enlázalos para separar Seasonal y Regular.',
    state: {
      locked: 'Bloqueada',
      available: 'Disponible',
      started: 'En curso',
      completed: 'Completada',
      failed: 'Fallida',
    },
  },
  en: {
    appTitle: 'Escape From Gorditos',
    homeChooseTitle: 'Choose how to use the app',
    homeChooseHint: 'Pick a mode to get started. You can return here from the logo.',
    homeRoutesHint: 'Draw and review routes on maps, including shared fixed points.',
    homeCardRoutes: 'Routes Zone',
    homeCardPvp: 'PvP Zone',
    homeCardSeasonal: 'PvP Season',
    homeCardPerks: 'Calc Perks',
    homeCardGoals: 'Goals',
    homeCardAdmin: 'Admin',
    homeCardTagRoutes: 'MAPS',
    homeCardTagRegular: 'REGULAR',
    homeCardTagSeasonal: 'SEASONAL',
    homeCardTagPerks: 'PERKS',
    homeCardTagGoals: 'GOALS',
    homeCardTagAdmin: 'PANEL',
    homeAdminCodePublic: 'PUBLIC code',
    homeAdminCodeMv: 'MV code',
    homePerksHint: 'Calculate the balance of positive and negative perks for Untar Control.',
    homeGoalsHint: 'Select goals and highlight the required quests in PVP and Season.',
    goalsTitle: 'Goals',
    goalsHint:
      'Pick one or more goals and a colour. Required quests will be highlighted with that colour in PVP and Season mission views.',
    goalsColor: 'Colour',
    goalsClear: 'Clear goals',
    goalsOpenPvp: 'Go to PVP missions',
    goalsOpenSeason: 'Go to Season missions',
    goalsModeLabel: 'Game mode',
    goalsOpenMissions: (mode) => `Go to ${mode} missions`,
    goalsTasksCount: (count) => `${count} quests`,
    goalsTreesTitle: 'Goal trees',
    goalsNoSelection: 'Pick a goal or a reward quest from the left to view its requirement tree.',
    goalsNoTasks: 'No quests were found for this goal in the current mode.',
    goalsProgress: (completed, total) => `${completed} / ${total} completed`,
    goalsTreeHint:
      'Nested quests are prerequisites: complete the lower ones first until you reach the goal. Dashed lines are alternatives (not all of them are needed).',
    goalsZoomControls: 'Tree zoom controls',
    goalsZoomIn: 'Zoom in',
    goalsZoomOut: 'Zoom out',
    goalsZoomReset: 'Reset zoom',
    goalsZoomHint: 'Drag to pan · Ctrl + wheel to zoom',
    goalsDeepGoalsTitle: 'Deep Goals',
    goalsRewardFilterTitle: 'Relevant rewards',
    goalsRewardFilterHint:
      'Filter quests by useful rewards (cases, containers, THICC, medical, injector…). Select one to add it as a goal.',
    goalsRewardCategoryAll: 'All',
    goalsRewardCategoryCases: 'Cases & containers',
    goalsRewardCategorySecure: 'Deep Goals',
    goalsRewardSearchPlaceholder: 'Search reward or quest (e.g. THICC, medical, injector)…',
    goalsRewardNoResults: 'No relevant rewards match the filter in this mode.',
    goalsRewardResultsCount: (count) => `${count} reward quests`,
    goalsRewardAdd: 'Add goal',
    goalsRewardSelected: 'Goal added',
    goalsRewardGoalDescription: (rewards) => `Reward: ${rewards}`,
    goalsRewardUnavailable: 'Quest not available in this mode',
    goalsNodeModalTitle: 'Quest information',
    goalsViewRequirementTree: 'View requirement tree',
    goalsNodeUnavailable:
      'Detailed information for this quest is not available from the API for this mode.',
    calcPerksTitle: 'Calc Perks',
    calcPerksHint:
      'Select negative and positive perks to calculate your balance. Negatives add points; positives deduct them.',
    calcPerksSummaryLabel: 'Perk balance summary',
    calcPerksNegatives: 'Negative perks',
    calcPerksPositives: 'Positive perks',
    calcPerksBalance: 'Balance',
    calcPerksSelected: 'selected',
    calcPerksValid: 'Valid',
    calcPerksInvalid: 'Invalid',
    calcPerksClear: 'Clear selection',
    calcPerksNegHint: 'They handicap you and add points.',
    calcPerksPosHint: 'They benefit you and deduct points.',
    calcPerksAchievements: 'Achievements',
    calcPerksAchievementsHint:
      'Click an achievement to plan it and automatically add the required perks; click again to deselect it. Grey achievements are blocked by your current selection.',
    calcPerksAchievementsShow: 'Show achievements',
    calcPerksAchievementsHide: 'Hide achievements',
    calcPerksAchievementBlocked: (names) => `Blocked by: ${names}`,
    calcPerksAchievementSelected: 'Selected',
    calcPerksConflictBlocked: (names) => `Incompatible with: ${names}`,
    calcPerksAchievementsAvailable: 'Achievements you can get with this loadout',
    calcPerksAchievementsNoneAvailable: 'None with the current selection.',
    seasonStartNoticeTitle: 'Before you start the season',
    seasonStartNoticeBody:
      'The gorditos recommend that you empty your logs folder before you start playing the season, to avoid quest tracking issues. The default path is:',
    seasonStartNoticeSteamLabel: 'Steam',
    seasonStartNoticeSteamPath: '...\\steamapps\\common\\Escape From Tarkov\\Logs',
    seasonStartNoticeSteamOldPath:
      'Older versions: ...\\Escape From Tarkov\\build\\Logs',
    seasonStartNoticeBattlestateLabel: 'Battlestate Launcher',
    seasonStartNoticeBattlestatePath: '...\\Battlestate Games\\EFT\\Logs',
    seasonStartNoticeDontShowAgain: "Don't show this notice again",
    seasonStartNoticeClose: 'Got it',
    versionNewsTitle: 'Version news',
    versionNewsEmpty: 'No news recorded for this version.',
    homeBack: 'Home',
    subtitle: (n) => `Quest tracker · ${n} quests · data from tarkov.dev`,
    loading: 'Loading quests from tarkov.dev…',
    loadError: 'Failed to load',
    retry: 'Retry',
    incompleteTasksTitle: 'Incomplete quest list',
    incompleteTasksBody: (count) =>
      `The tarkov.dev API returned only ${count} quest(s) instead of the usual several hundred. `
      + 'This is a temporary issue with the tarkov.dev service (or your connection to it), not with the log '
      + 'reader or your quests: with such an incomplete list, no quest detected in the logs (or in Local mode) '
      + 'can be matched correctly, so nothing shows up. Please retry in a moment.',
    staleCacheNotice:
      'Neither GraphQL nor json.tarkov.dev responded: showing bundled offline quests.',
    staleCacheNoticeDetail: (detail) => `Detail: ${detail}`,
    searchPlaceholder: 'Search quest or trader…',
    searchAllPlaceholder: 'Search by name or description…',
    allTraders: 'All traders',
    allMaps: 'All maps',
    allStatuses: 'All statuses',
    statusAvailable: 'Available',
    statusStarted: 'In progress',
    statusCompleted: 'Completed',
    statusLocked: 'Locked',
    playerLevel: 'Player level',
    playerLevelLogsHint:
      'In Logs mode, level is auto-detected from the highest level required by your active or completed quests.',
    gameMode: 'Game mode',
    gameModeLabel: {
      regular: 'PvP',
      pve: 'PvE',
      seasonal: 'Seasonal',
    },
    gameModeHint: {
      regular: 'Permanent PvP Zone character',
      pve: 'Permanent PvE Zone character',
      seasonal: 'Seasonal character (independent progress; resets each season)',
    },
    settings: 'Settings',
    traderLevels: 'Trader loyalty levels',
    traderLevelsHint:
      'Auto-detected: an active or completed quest that requires a given LL sets that as the minimum. You can raise it manually if needed.',
    loyaltyShort: (n) => `LL${n}`,
    exportProgress: 'Export progress',
    importProgress: 'Import progress',
    refreshTasks: 'Refresh quests',
    resetAll: 'Reset all',
    progressCopied: 'Progress copied to clipboard',
    pasteProgress: 'Paste exported progress JSON:',
    invalidJson: 'Invalid JSON',
    confirmReset: 'Delete all progress?',
    wipeAll: 'Wipe All',
    headerAppMenu: 'App menu',
    logsPanelTitle: 'Logs sync',
    logsPanelManage: 'Manage logs',
    confirmWipeAll:
      'All data stored in the browser will be deleted (quest progress, Story campaign, language, etc.). This cannot be undone.\n\nContinue?',
    footerVisits: (n) => `${n.toLocaleString('en-US')} unique visit${n === 1 ? '' : 's'}`,
    footerOnline: (n) => `${n.toLocaleString('en-US')} online`,
    footerLastUpdate: 'Last update',
    footerLogout: 'Sign out',
    feedbackButton: 'Report/Feedback',
    ucReportFooterButton: 'Report UC Document Marker',
    ucReportTitle: 'New UC document',
    ucReportHint:
      'Pick a map, place the marker, attach a screenshot, then submit. An admin will review it before publishing.',
    ucReportMap: 'Map',
    ucReportPlaceHint: 'Click the map to place the marker',
    ucReportMapMissing: 'No image available for this map.',
    ucReportLabel: 'Label (optional)',
    ucReportLabelPlaceholder: 'e.g. 212 ROOM',
    ucReportImage: 'Document image',
    ucReportImageUpload: 'Upload image',
    ucReportImageReplace: 'Replace image',
    ucReportImageClear: 'Remove image',
    ucReportImageError: 'Could not process the image.',
    ucReportNeedPin: 'Place a marker on the map.',
    ucReportNeedImage: 'Attach a document image.',
    ucReportSubmit: 'Submit',
    ucReportSending: 'Sending…',
    ucReportSuccess: 'Submitted. An admin will review it in Reports.',
    ucReportSessionError: 'Invalid session. Please sign in again.',
    ucReportNetworkError: 'Network error. Please try again.',
    ucReportSubmitError: 'Could not submit the report.',
    adminDashboardTitle: 'Admin panel',
    adminNavDashboard: 'Dashboard',
    adminNavRoutes: 'Fixed routes',
    adminReportsTitle: 'Reports',
    adminReportsHint: 'UC Document points submitted by users.',
    adminReportsFilter: 'Report status',
    adminReportsPending: 'Pending',
    adminReportsAccepted: 'Accepted',
    adminReportsRejected: 'Rejected',
    adminReportsRefresh: 'Refresh',
    adminReportsDragHint: 'Drag the marker to reposition it before accepting',
    adminRefresh: 'Refresh',
    adminForceSync: 'Force sync',
    adminSyncing: 'Syncing…',
    adminReportsEmpty: 'No reports in this status.',
    adminReportsEmptyMap: 'No reports on this map.',
    adminReportsMapFilter: 'Filter by map',
    adminReportsAllMaps: 'All maps',
    adminReportsMarkersLegend: 'Current markers',
    adminReportsSelect: 'Select a report from the list.',
    adminReportsAccept: 'Accept',
    adminReportsReject: 'Reject',
    adminReportsNav: 'Reports',
    feedbackTitle: 'Report / Feedback',
    feedbackFieldTitle: 'Title',
    feedbackFieldTitlePlaceholder: 'Short summary',
    feedbackFieldMessage: 'Message',
    feedbackFieldMessagePlaceholder: 'Describe the issue or idea…',
    feedbackAttachments: 'Screenshots',
    feedbackAttachmentsHint: 'Paste a screenshot (Ctrl+V) or upload images from your computer.',
    feedbackUpload: 'Upload image',
    feedbackRemoveImage: 'Remove image',
    feedbackImageError: 'Could not process the image.',
    feedbackRequired: 'Title and message are required.',
    feedbackSend: 'Send',
    feedbackSending: 'Sending…',
    feedbackSendError: 'Could not send. Please try again.',
    feedbackSuccess: 'Thanks. Your message was sent.',
    feedbackCancel: 'Cancel',
    feedbackClose: 'Close',
    noTasksFilter: 'No quests match these filters.',
    noActiveTasks: 'You have no quests in progress.',
    noCompletedTasks: 'You have no completed quests.',
    selectTask: 'Select a quest to view details',
    tabAll: 'All',
    tabActive: 'Active',
    tabCompleted: 'Completed',
    tabRoutes: 'Routes',
    tabStory: 'Story',
    tabSideQuest: 'Side Quest',
    tabAllQuests: 'Quests',
    routesTitle: 'Map routes',
    routesHint:
      'Draw route points on any Tarkov map. Separate from quests — just for planning your runs.',
    routesOpenMap: 'Open map',
    routesBackToMaps: 'All maps',
    routesDrawHint:
      'Pick a color and click the map to add points. Drag to pan when zoomed; use “Draw arrow” to create one. Drag a pin to move it; click a pin/arrow to remove it.',
    routesPointColor: 'Player color',
    routesCustomColor: 'Custom',
    routesPlayerNamePlaceholder: 'Player name',
    routesPoints: (n) => `${n} point${n === 1 ? '' : 's'}`,
    routesPointLabel: (n) => `Point ${n}`,
    routesNoPoints: 'No points on this map yet.',
    routesUndo: 'Undo',
    routesClear: 'Clear route',
    routesConfirmClear: 'Clear all points on this map?',
    routesRemovePoint: 'Remove point',
    routesRemoveArrow: 'Remove arrow',
    routesArrows: (n) => `${n} arrow${n === 1 ? '' : 's'}`,
    routesArrowsSection: 'Arrows',
    routesArrowLabel: (n) => `Arrow ${n}`,
    routesNoArrows: 'No arrows on this map.',
    routesDrawArrow: 'Draw arrow',
    routesDrawArrowActive: 'Drawing arrow…',
    routesDrawArrowCancel: 'Cancel arrow',
    routesDrawArrowHint: 'Drag on the map to draw the arrow. On release it is saved and pan returns.',
    routesPointLabelPlaceholder: 'Marker',
    routesFixedSection: 'Fixed points',
    routesPersonalSection: 'Your points',
    routesFixedPoints: (n) => `${n} fixed`,
    routesFixedTotal: (n) => `Total: ${n} marker${n === 1 ? '' : 's'}`,
    routesFixedHint: 'Fixed points are set by an admin and visible to everyone.',
    routesNoFixedPoints: 'No fixed points on this map.',
    routesFixedLoading: 'Loading fixed points…',
    routesFixedLoadError: 'Could not load fixed points.',
    routesHideFixedPoints: 'Hide fixed points',
    routesShowFixedPoints: 'Show fixed points',
    routesFixedLayers: 'Map layers',
    routesShowLayer: (name) => `Show ${name}`,
    routesHideLayer: (name) => `Hide ${name}`,
    routesPmcSpawns: 'PMC spawns',
    routesPmcSpawnTooltip: 'PMC spawn point',
    routesUntarControl: 'UNTAR Control',
    routesUntarSpawnTooltip: 'UNTAR point',
    routesExtractPmc: 'PMC extracts',
    routesExtractScav: 'Scav extracts',
    routesExtractShared: 'Shared extract',
    routesExtractTooltipHint: 'Map extract',
    adminRoutesTitle: 'Admin · Fixed route points',
    adminRoutesHint: 'Create and edit shared points. Stored on the server (Turso).',
    adminRoutesImportMarkers: 'Refresh markers',
    adminRoutesImportingMarkers: 'Refreshing markers…',
    adminRoutesMarkersImported: (count) =>
      `${count} new proposal(s) pending review in Reports.`,
    routeEnvironmentRegular: 'PVP Zone',
    routeEnvironmentSeasonal: 'Seasonal / Routes',
    routeEnvironmentHint: 'PVP Zone and Seasonal have separate maps. Routes shares data with Seasonal.',
    adminLoginTitle: 'Admin access',
    adminTokenLabel: 'Admin token',
    adminTokenPlaceholder: 'ADMIN_TOKEN',
    adminLogin: 'Sign in',
    adminLogout: 'Sign out',
    adminBackToDashboard: 'Admin panel',
    adminLoginError: 'Invalid token or API unavailable.',
    adminDrawHint: 'Pick a color and click the map to create a fixed point. Drag a pin to move it; click to remove it.',
    adminPointLabel: 'Label',
    adminPointLabelPlaceholder: 'Point name (optional)',
    adminPointImage: 'Image',
    adminPointImageHint: 'Shown on hover; click the point to view it larger.',
    adminPointImageUpload: 'Upload image',
    adminPointImageClear: 'Remove image',
    adminPointImageError: 'Could not process the image. Try a smaller one.',
    routesPointImageModal: 'Point image',
    adminMarkerType: 'Marker type',
    adminMarkerTypeDefault: 'Normal',
    adminMarkerTypeUcDocument: 'UC Document',
    adminMarkerTypeFloor: (floor) => `Floor ${floor}`,
    adminMarkerTypeUcDocumentHint:
      'Blue UC pin with an optional label. The text appears above the image on hover and in the full view.',
    adminUcDocumentLabelPlaceholder: '212 ROOM',
    adminSaveLabel: 'Save label',
    adminWorking: 'Saving…',
    adminDeletePoint: 'Delete fixed point',
    allChapters: 'All chapters',
    searchStoryPlaceholder: 'Search objective or chapter…',
    selectStoryNode: 'Select a Story campaign objective',
    storyNodeKind: 'Type',
    storyItems: 'Objectives / items',
    storyNodeType: {
      default: 'Main',
      optional: 'Optional',
      choice: 'Choice',
    },
    storyApiTasksTitle: 'tarkov.dev quests (Lightkeeper / Labyrinth)',
    storyLightkeeperTitle: 'Lightkeeper (tarkov.dev)',
    language: 'Language',
    openAdminPanel: 'Admin',
    viewMode: 'View',
    viewModeNormal: 'Normal',
    viewModeCompact: 'Compact',
    viewModeTable: 'Table',
    tableColName: 'Quest',
    tableColTrader: 'Trader',
    tableColMap: 'Map',
    tableColItems: 'Key items',
    tableColActions: 'Actions',
    tableSectionActive: 'Active',
    tableSectionAvailable: 'Available',
    tableSectionCompleted: 'Completed',
    tableSectionLocked: (n) => `Locked / failed (${n})`,
    tableNoTasks: 'No quests in this section.',
    kappa: 'Kappa',
    requires: 'Requires:',
    levelShort: (n) => `Lvl ${n}`,
    start: 'Start',
    complete: 'Complete',
    reset: 'Reset',
    markStarted: 'Mark as started',
    markCompleted: 'Mark as completed',
    resetProgress: 'Reset progress',
    lockedHint: 'Meet the requirements (trader Loyalty Level, player level, and previous quests) to unlock this quest.',
    minLevel: 'Min. level',
    faction: 'Faction',
    kappaRequired: 'Required for Kappa',
    prerequisiteFor: (n) => (n === 1 ? 'Required for 1 quest' : `Required for ${n} quests`),
    goalBadge: 'Goal',
    viewWiki: 'View on Wiki',
    viewWikiOn: 'View on',
    prevQuests: 'Previous quests',
    traderReqs: 'Trader requirements',
    requiredKeys: 'Required keys',
    objectives: 'Objectives',
    objectiveDone: 'Objective completed',
    objectivePending: 'Mark objective as completed',
    rewards: 'Rewards',
    reputation: 'reputation',
    level: 'level',
    optional: 'optional',
    anyMap: 'Any map',
    anyItem: 'Any item',
    activeByMap: (n) => `${n} in progress`,
    completedByMap: (n) => `${n} completed`,
    viewMap: 'Map',
    viewMapOnTarkovDev: 'View on tarkov.dev →',
    mapMarkersTitle: (n) => `${n} map location${n === 1 ? '' : 's'}`,
    mapMarkersNoLocation: (n) =>
      `${n} quest${n === 1 ? '' : 's'} without an exact map location`,
    mapPlaceSelectHint: 'Select a quest, then click the map to place it.',
    mapPlaceClickHint: 'Click the map to place',
    mapPlaceBanner: (name) => `Place «${name}» on the map`,
    mapPlaceCancel: 'Cancel',
    mapRoutePointsEditHint:
      'Click the map to add a point. Click a pin to remove it. When zoomed, drag to pan.',
    mapCollapsePanel: 'Hide panel',
    mapExpandPanel: 'Show panel',
    taskDetailMapLocations: 'Map locations',
    taskDetailMapMarkerCount: (count) =>
      count === 1 ? '1 location' : `${count} locations`,
    taskDetailOpenMap: 'Open map',
    mapMarkerManual: 'Manual location',
    mapClearCustomMarker: 'Remove manual location',
    close: 'Close',
    dataSource: 'Data source',
    dataSourceLocal: 'Local',
    dataSourceLogs: 'Logs',
    dataSourceLogsUnsupportedTitle: 'Your browser cannot pick folders',
    logsConnect: 'Connect Logs folder',
    logsReconnect: 'Reconnect',
    logsChangeFolder: 'Change folder',
    logsRefreshFolder: 'Refresh (pick the folder again)',
    logsSnapshotHint:
      'In this browser the folder is read as a snapshot. To see new quests, pick the Logs folder again.',
    logsDisconnect: 'Disconnect',
    logsConnecting: 'Connecting…',
    logsNeedsPermission: 'Folder access permission required',
    logsSyncedAt: (time) => `Synced · ${time}`,
    logsErrorPrefix: 'Sync error',
    logsNoSessionsFoundError:
      'The selected folder has no "log_YYYY.MM.DD_H-mm-ss…" session subfolders. '
      + 'This usually means it is not the right "Logs" folder: make sure you opened it directly '
      + '(not a parent folder or a specific session subfolder) and pick a different folder.',
    logsRetry: 'Retry',
    logsPathHint:
      'Typical Tarkov Logs folder path:\n\n'
      + '• Steam: ...\\steamapps\\common\\Escape From Tarkov\\Logs\n'
      + '  (older versions: ...\\Escape From Tarkov\\build\\Logs)\n'
      + '• BSG launcher: ...\\Battlestate Games\\EFT\\Logs\n\n'
      + 'Most reliable way to find it: open it from the game launcher → profile menu → Logs.\n'
      + 'Select the "Logs" folder itself (the one containing "log_YYYY.MM.DD_H-mm-ss…" subfolders), not a specific session subfolder.',
    logsStats: (sessions, totalSessions, tasks, version) => {
      const sessionsPart = totalSessions > sessions
        ? `${sessions}/${totalSessions} sessions from the current wipe`
        : `${sessions} session(s)`;
      const versionPart = version ? ` (v${version})` : '';
      return `${sessionsPart}${versionPart} · ${tasks} quest(s) detected`;
    },
    logsNoEventsHint:
      'No quest events were found in the logs. Check that you selected the correct "Logs" folder '
      + '(the one containing "log_YYYY.MM.DD_H-mm-ss…" subfolders) and that each one contains a '
      + '"notifications.log" file. Note that the game only keeps a limited number of recent sessions: '
      + 'progress from already-purged sessions cannot be recovered from the logs.',
    logsNoNotificationFilesHint:
      'Session folders were found, but no notifications.log file could be read. '
      + 'Pick the Logs folder again; if the game is running, close the raid or the client '
      + 'so the browser can read those files.',
    logStateDetected: (state) => `Detected in logs: ${state}`,
    logStateNotDetected: 'Not detected in logs (task predates the saved sessions). Progress updates only from in-game events.',
    logLockedHint: 'Detected in logs: state is controlled by the game, not editable.',
    logsUnmatchedIds: (n) => `${n} unmatched quest ID(s)`,
    logsUnmatchedStatus: (completed, started, failed) => {
      const parts: string[] = [];
      if (completed > 0) parts.push(`${completed} completed`);
      if (started > 0) parts.push(`${started} in progress`);
      if (failed > 0) parts.push(`${failed} failed`);
      return parts.length > 0 ? parts.join(' · ') : 'No known status';
    },
    logsUnmatchedTitle: (n) =>
      `${n} quest(s) in logs with no match in the current list`,
    logsUnmatchedBody:
      'They appear in your logs but not in the loaded quests (different game mode, incomplete list, or unknown IDs).',
    logsUnmatchedOk: 'This does not affect quests that matched correctly.',
    logsWipeStartTitle: 'Wipe start point',
    logsWipeStartAuto: 'Automatic (latest detected version)',
    logsWipeStartAll: 'Use full history (no filtering)',
    logsWipeStartOption: (date, version) => `From ${date} · v${version}`,
    logsWipeStartAutoTag: ' (auto)',
    logsProfilesTitle: 'PMC profiles (logs)',
    logsProfilesHint:
      'Seasonal and PVP Regular use different ProfileIds. Assign each profile to the right mode; '
      + 'connecting Logs in a mode with no profile auto-links the latest seen one.',
    logsProfileRegular: 'PVP Zone',
    logsProfileSeasonal: 'Seasonal',
    logsProfileUnassigned: 'Unassigned',
    logsProfileActive: 'active',
    logsProfileNeedsAssign: 'Unassigned profiles found. Link them to separate Seasonal and Regular.',
    state: {
      locked: 'Locked',
      available: 'Available',
      started: 'In progress',
      completed: 'Completed',
      failed: 'Failed',
    },
  },
};

export function getTranslations(lang: Lang): Translations {
  return translations[lang];
}
