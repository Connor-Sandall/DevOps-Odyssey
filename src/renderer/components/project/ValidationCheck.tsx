import React from "react"

interface ValidationCheckProps {
  description: string
  passed: boolean
  onValidate: () => void
}

export function ValidationCheck({ description, passed, onValidate }: ValidationCheckProps): React.ReactElement {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-gray-700">
      <span className="text-sm">{description}</span>
      <button
        onClick={onValidate}
        disabled={passed}
        className={`px-3 py-1 rounded text-sm font-medium ${passed ? "bg-green-500/20 text-green-400" : "btn-primary"}`}
      >
        {passed ? "Passed" : "Validate"}
      </button>
    </div>
  )
}
