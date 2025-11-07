import { NextRequest, NextResponse } from 'next/server'
import { generateProjectIdea, generateTeamNames } from '@/app/lib/do-inference'

export interface GenerateIdeasRequest {
  teamCount: number
  teamNames: (string | null)[] // null means auto-generate
}

export interface GeneratedProject {
  teamName: string
  projectName: string
  tagline: string
  description: string
  techStack: string[]
  whyItWins: string
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateIdeasRequest = await request.json()
    const { teamCount, teamNames } = body

    if (!teamCount || teamCount < 1 || teamCount > 50) {
      return NextResponse.json(
        { error: 'Team count must be between 1 and 50' },
        { status: 400 }
      )
    }

    // Step 1: Generate team names for any null entries
    const nullCount = teamNames.filter(name => name === null).length
    let generatedNames: string[] = []

    if (nullCount > 0) {
      generatedNames = await generateTeamNames(nullCount)
    }

    // Step 2: Merge user-provided and generated names
    let generatedIndex = 0
    const finalTeamNames = teamNames.map(name => {
      if (name === null) {
        return generatedNames[generatedIndex++]
      }
      return name
    })

    // Step 3: Generate project ideas for all teams in parallel
    const projectPromises = finalTeamNames.map(async (teamName) => {
      const idea = await generateProjectIdea(teamName)
      return {
        teamName,
        ...idea,
      }
    })

    const projects = await Promise.all(projectPromises)

    return NextResponse.json({ projects })
  } catch (error) {
    console.error('Error generating ideas:', error)
    return NextResponse.json(
      { error: 'Failed to generate project ideas' },
      { status: 500 }
    )
  }
}
