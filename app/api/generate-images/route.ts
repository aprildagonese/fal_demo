import { NextRequest, NextResponse } from 'next/server'
import { callFalModel, createImagePrompt, type ProjectIdea } from '@/app/lib/do-inference'

export interface GenerateImageRequest {
  project: ProjectIdea & { teamName: string }
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateImageRequest = await request.json()
    const { project } = body

    if (!project || !project.projectName) {
      return NextResponse.json(
        { error: 'Project data is required' },
        { status: 400 }
      )
    }

    // Generate image prompt from project idea
    const prompt = createImagePrompt(project)

    // Call Fal model to generate image
    const imageUrl = await callFalModel(prompt, 'fal-ai/flux/schnell')

    return NextResponse.json({ imageUrl })
  } catch (error) {
    console.error('Error generating image:', error)
    return NextResponse.json(
      { error: 'Failed to generate image' },
      { status: 500 }
    )
  }
}
