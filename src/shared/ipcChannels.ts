export const IPC_CHANNELS = {
  USER: {
    GET_PROFILE: "db:user:getProfile",
    UPDATE_PROFILE: "db:user:updateProfile",
    CREATE_PROFILE: "db:user:createProfile",
    GET_CURRENT_USER_ID: "db:user:getCurrentUserId",
    SET_CURRENT_USER_ID: "db:user:setCurrentUserId",
    LIST_ACCOUNTS: "db:user:listAccounts",
    CREATE_ACCOUNT: "db:user:createAccount",
    DELETE_ACCOUNT: "db:user:deleteAccount",
    GET_REMEMBER_ME: "db:user:getRememberMe",
    SET_REMEMBER_ME: "db:user:setRememberMe"
  },
  PROGRESS: {
    GET: "db:progress:get",
    UPDATE: "db:progress:update",
    GET_RESUME_STATE: "db:progress:getResumeState",
    SET_RESUME_STATE: "db:progress:setResumeState",
    GET_MODULE_PROGRESS: "db:progress:getModuleProgress",
    GET_ALL: "db:progress:getAll"
  },
  XP: {
    GET: "db:xp:get",
    ADD: "db:xp:add",
    GET_TRANSACTIONS: "db:xp:getTransactions"
  },
  ACHIEVEMENTS: {
    GET_ALL: "db:achievements:getAll",
    UNLOCK: "db:achievements:unlock",
    GET_USER_ACHIEVEMENTS: "db:achievements:getUserAchievements",
    CHECK_TRIGGERS: "db:achievements:checkTriggers",
    GET_CLOSEST: "db:achievements:getClosest"
  },
  CURRICULUM: {
    GET_MODULES: "db:curriculum:getModules",
    GET_SUBTOPICS: "db:curriculum:getSubtopics",
    GET_PROJECTS: "db:curriculum:getProjects",
    GET_PROJECT_DETAIL: "db:curriculum:getProjectDetail"
  },
  STREAK: {
    GET: "db:streak:get",
    RECORD_ACTIVITY: "db:streak:recordActivity"
  },
  APP: {
    GET_THEME: "app:theme:get",
    SET_THEME: "app:theme:set",
    RESET_PROGRESS: "app:resetProgress",
    RESTART_TO_UPDATE: "app:restartToUpdate"
  },
  WINDOW: {
    MINIMIZE: "app:window:minimize",
    MAXIMIZE: "app:window:maximize",
    UNMAXIMIZE: "app:window:unmaximize",
    CLOSE: "app:window:close",
    TOGGLE_FULL_SCREEN: "app:window:toggleFullScreen",
    IS_MAXIMIZED: "app:window:isMaximized",
    IS_FULL_SCREEN: "app:window:isFullScreen"
  }
} as const

/** Event name main sends to renderer when an update has been downloaded (subscribe in preload). */
export const APP_UPDATE_DOWNLOADED_EVENT = "app:update-downloaded"
