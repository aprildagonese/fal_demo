import { NextResponse } from 'next/server'

const DO_API_KEY = process.env.DO_API_KEY
const DO_INFERENCE_ENDPOINT = 'https://inference.do-ai.run/v1/chat/completions'

export async function POST() {
  try {
    if (!DO_API_KEY) {
      throw new Error('DO_API_KEY environment variable is required')
    }

    // Use Haiku for faster generation
    const response = await fetch(DO_INFERENCE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DO_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'anthropic-claude-3.5-haiku', // Faster model for quick name generation
        max_tokens: 50,
        messages: [
          {
            role: 'user',
            content: 'Generate a single creative and fun hackathon team name. Make it clever, tech-related, and slightly humorous. Return ONLY the team name, nothing else.',
          },
        ],
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Anthropic API error: ${response.status} - ${error}`)
    }

    const data = await response.json()
    const teamName = data.choices[0].message.content.trim()

    return NextResponse.json({ teamName })
  } catch (error) {
    console.error('Error generating team name:', error)
    return NextResponse.json(
      { error: 'Failed to generate team name' },
      { status: 500 }
    )
  }
}
