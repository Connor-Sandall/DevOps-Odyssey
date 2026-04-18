import { registerUserIPC } from "./user"
import { registerProgressIPC } from "./progress"
import { registerXPIPC } from "./xp"
import { registerAchievementIPC } from "./achievements"
import { registerCurriculumIPC } from "./curriculum"
import { registerThemeIPC } from "./theme"
import { registerWindowIPC } from "./window"
import { registerAppIPC } from "./app"
import { registerStreakIPC } from "./streak"

export function registerAllIPC(getMainWindow: () => import("electron").BrowserWindow | null): void {
  registerUserIPC()
  registerProgressIPC()
  registerXPIPC()
  registerAchievementIPC()
  registerCurriculumIPC()
  registerThemeIPC()
  registerWindowIPC(getMainWindow)
  registerAppIPC()
  registerStreakIPC()
}
