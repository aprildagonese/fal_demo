'use client'

import { useState } from 'react'

interface InputFormProps {
  onGenerate: (teamCount: number, teamNames: (string | null)[]) => void
  isGenerating: boolean
}

export default function InputForm({ onGenerate, isGenerating }: InputFormProps) {
  const [teamCount, setTeamCount] = useState(3)
  const [teamInputs, setTeamInputs] = useState<{ name: string }[]>(
    Array.from({ length: 3 }, () => ({ name: '' }))
  )
  const [generatingIndex, setGeneratingIndex] = useState<number | null>(null)

  const handleTeamCountChange = (count: number) => {
    const newCount = Math.max(1, Math.min(50, count))
    setTeamCount(newCount)

    // Adjust team inputs array
    const currentLength = teamInputs.length
    if (newCount > currentLength) {
      // Add new inputs
      setTeamInputs([
        ...teamInputs,
        ...Array.from({ length: newCount - currentLength }, () => ({
          name: '',
        })),
      ])
    } else if (newCount < currentLength) {
      // Remove excess inputs
      setTeamInputs(teamInputs.slice(0, newCount))
    }
  }

  const handleTeamNameChange = (index: number, name: string) => {
    const newInputs = [...teamInputs]
    newInputs[index] = { name }
    setTeamInputs(newInputs)
  }

  const handleGenerateName = async (index: number) => {
    setGeneratingIndex(index)
    try {
      const response = await fetch('/api/generate-team-name', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!response.ok) {
        throw new Error('Failed to generate team name')
      }

      const { teamName } = await response.json()
      handleTeamNameChange(index, teamName)
    } catch (error) {
      console.error('Error generating team name:', error)
      alert('Failed to generate team name')
    } finally {
      setGeneratingIndex(null)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Convert inputs to API format: use name if provided, else null
    const teamNames = teamInputs.map((input) =>
      input.name.trim() ? input.name.trim() : null
    )

    onGenerate(teamCount, teamNames)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-10 border border-gray-100">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">
          Hackathon Configuration
        </h2>

        {/* Team Count Input */}
        <div className="mb-10">
          <label htmlFor="teamCount" className="block text-base font-semibold text-gray-700 mb-3">
            Number of Teams
          </label>
          <input
            id="teamCount"
            type="number"
            min="1"
            max="50"
            value={teamCount}
            onChange={(e) => handleTeamCountChange(parseInt(e.target.value) || 1)}
            className="w-full px-5 py-3 text-lg border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
            disabled={isGenerating}
          />
          <p className="mt-3 text-sm text-gray-500">
            Choose between 1 and 50 teams
          </p>
        </div>

        {/* Team Names Input */}
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-5">Team Names</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {teamInputs.map((input, index) => (
              <div key={index} className="flex items-center gap-4">
                <span className="text-sm font-semibold text-gray-600 w-24">
                  Team {index + 1}
                </span>
                <input
                  type="text"
                  value={input.name}
                  onChange={(e) => handleTeamNameChange(index, e.target.value)}
                  disabled={isGenerating}
                  placeholder="Enter team name or generate one"
                  className="flex-1 px-5 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => handleGenerateName(index)}
                  disabled={isGenerating || generatingIndex !== null}
                  className="px-5 py-3 bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  {generatingIndex === index ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    </span>
                  ) : (
                    '✨ Generate'
                  )}
                </button>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-gray-500 leading-relaxed">
            Enter team names manually or click &quot;Generate&quot; for AI-powered creative names
          </p>
        </div>
      </div>

      {/* Generate Button */}
      <button
        type="submit"
        disabled={isGenerating}
        className={`w-full py-5 px-8 text-xl font-bold rounded-2xl shadow-xl transition-all ${
          isGenerating
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700 text-white transform hover:scale-[1.02] hover:shadow-2xl'
        }`}
      >
        {isGenerating ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Generating Projects...
          </span>
        ) : (
          'Generate Hackathon Projects'
        )}
      </button>
    </form>
  )
}
