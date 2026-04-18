import React, { useEffect } from "react"
import { playNotificationSound } from "../../utils/sound"

interface CompletionScreenProps {
  projectTitle: string
  xpEarned: number
  leveledUp?: boolean
  onContinue: () => void
}

export function CompletionScreen({ projectTitle, xpEarned, leveledUp, onContinue }: CompletionScreenProps): React.ReactElement {
  useEffect(() => {
    if (leveledUp) playNotificationSound()
  }, [leveledUp])

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="animate-xp-pop text-6xl mb-4">{"\u{1F3C6}"}</div>
      <h2 className="text-2xl font-bold mb-2">Project Complete!</h2>
      {leveledUp && (
        <p className="text-xp-gold font-semibold mb-2 animate-level-up">Level up!</p>
      )}
      <p className="text-gray-400 mb-4">{projectTitle}</p>
      <div className="text-xp-gold font-bold text-xl mb-6">+{xpEarned} XP</div>
      <button onClick={onContinue} className="btn-primary">
        Continue
      </button>
    </div>
  )
}
