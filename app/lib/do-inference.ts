/**
 * DigitalOcean Serverless Inference Client
 * Unified client for both Anthropic and Fal models
 */

// Fixed DO Serverless Inference endpoint
const DO_INFERENCE_ENDPOINT = 'https://inference.do-ai.run/v1/chat/completions'

/**
 * Get API key with validation
 */
function getApiKey(): string {
  const DO_API_KEY = process.env.DO_API_KEY

  if (!DO_API_KEY) {
    throw new Error('DO_API_KEY environment variable is required')
  }

  return DO_API_KEY
}

/**
 * Call Anthropic Claude model via DO Serverless Inference
 */
export async function callAnthropicModel(
  prompt: string,
  systemPrompt?: string
): Promise<string> {
  const DO_API_KEY = getApiKey()

  try {
    const messages = []

    // Add system message if provided
    if (systemPrompt) {
      messages.push({
        role: 'system',
        content: systemPrompt,
      })
    }

    // Add user message
    messages.push({
      role: 'user',
      content: prompt,
    })

    const response = await fetch(DO_INFERENCE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DO_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'anthropic-claude-sonnet-4', // Latest Claude Sonnet model via DO
        max_tokens: 1024,
        messages,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Anthropic API error: ${response.status} - ${error}`)
    }

    const data = await response.json()
    return data.choices[0].message.content
  } catch (error) {
    console.error('Error calling Anthropic model:', error)
    throw error
  }
}

/**
 * Call Fal image generation model via DO Serverless Inference
 * Uses async-invoke endpoint with polling
 */
export async function callFalModel(
  prompt: string,
  model: 'fal-ai/flux/schnell' | 'fal-ai/fast-sdxl' = 'fal-ai/flux/schnell'
): Promise<string> {
  const DO_API_KEY = getApiKey()
  const FAL_ENDPOINT = 'https://inference.do-ai.run/v1/async-invoke'

  try {
    // Step 1: Submit the image generation request
    const submitResponse = await fetch(FAL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DO_API_KEY}`,
      },
      body: JSON.stringify({
        model_id: model,
        input: {
          prompt,
          ...(model === 'fal-ai/fast-sdxl' && {
            num_inference_steps: 20,
            guidance_scale: 7.5,
          }),
        },
      }),
    })

    if (!submitResponse.ok) {
      const error = await submitResponse.text()
      throw new Error(`Fal submission error: ${submitResponse.status} - ${error}`)
    }

    const { request_id } = await submitResponse.json()

    // Step 2: Poll for completion
    const maxAttempts = 60 // 60 seconds max wait
    let attempts = 0

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000)) // Wait 1 second

      // Check status
      const statusResponse = await fetch(
        `https://inference.do-ai.run/v1/async-invoke/${request_id}/status`,
        {
          headers: {
            'Authorization': `Bearer ${DO_API_KEY}`,
          },
        }
      )

      if (!statusResponse.ok) {
        const error = await statusResponse.text()
        throw new Error(`Fal status error: ${statusResponse.status} - ${error}`)
      }

      const statusData = await statusResponse.json()

      if (statusData.status === 'COMPLETE' || statusData.status === 'COMPLETED') {
        // Fetch the result
        const resultResponse = await fetch(
          `https://inference.do-ai.run/v1/async-invoke/${request_id}`,
          {
            headers: {
              'Authorization': `Bearer ${DO_API_KEY}`,
            },
          }
        )

        if (!resultResponse.ok) {
          const error = await resultResponse.text()
          throw new Error(`Fal result error: ${resultResponse.status} - ${error}`)
        }

        const resultData = await resultResponse.json()

        // Return the first image URL
        return resultData.output.images[0].url
      } else if (statusData.status === 'FAILED') {
        throw new Error(`Image generation failed: ${JSON.stringify(statusData)}`)
      }

      attempts++
    }

    throw new Error(`Image generation timed out after 60 seconds. Last status: ${JSON.stringify(await fetch(`https://inference.do-ai.run/v1/async-invoke/${request_id}/status`, { headers: { 'Authorization': `Bearer ${DO_API_KEY}` } }).then(r => r.json()).catch(() => 'unknown'))}`)
  } catch (error) {
    console.error('Error calling Fal model:', error)
    throw error
  }
}

/**
 * Generate team names using Anthropic
 */
export async function generateTeamNames(count: number): Promise<string[]> {
  const prompt = `Generate ${count} creative and fun hackathon team names.
Make them clever, tech-related, and slightly humorous.
Return ONLY a JSON array of strings, nothing else.
Example: ["Code Crusaders", "Bug Busters", "API Avengers"]`

  const response = await callAnthropicModel(prompt)

  try {
    // Extract JSON array from response
    const jsonMatch = response.match(/\[.*\]/s)
    if (!jsonMatch) {
      throw new Error('No JSON array found in response')
    }
    return JSON.parse(jsonMatch[0])
  } catch (error) {
    console.error('Error parsing team names:', error)
    // Fallback to generic names
    return Array.from({ length: count }, (_, i) => `Team ${i + 1}`)
  }
}

/**
 * Generate a hackathon project idea
 */
export interface ProjectIdea {
  projectName: string
  tagline: string
  description: string
  techStack: string[]
  whyItWins: string
}

export async function generateProjectIdea(teamName: string): Promise<ProjectIdea> {
  const systemPrompt = `You are a creative hackathon project idea generator.
Generate fun, slightly absurd, but technically plausible hackathon projects.
Make them entertaining and impressive-sounding.`

  const prompt = `Generate a creative hackathon project idea for a team called "${teamName}".
The project should be fun, slightly over-the-top, but technically possible.

Return ONLY valid JSON in this exact format:
{
  "projectName": "Name of the project",
  "tagline": "Catchy one-liner",
  "description": "2-3 sentence description of what it does",
  "techStack": ["Tech1", "Tech2", "Tech3"],
  "whyItWins": "One short punchy sentence (max 15 words) - funny or impressive reason this stands out"
}`

  const response = await callAnthropicModel(prompt, systemPrompt)

  try {
    // Extract JSON object from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON object found in response')
    }
    return JSON.parse(jsonMatch[0])
  } catch (error) {
    console.error('Error parsing project idea:', error)
    // Fallback project
    return {
      projectName: 'Generic Hackathon Project',
      tagline: 'Solving problems with code',
      description: 'An innovative solution to a common problem using modern technology.',
      techStack: ['React', 'Node.js', 'MongoDB'],
      whyItWins: 'It just works!',
    }
  }
}

/**
 * Generate image prompt from project idea
 */
export function createImagePrompt(project: ProjectIdea): string {
  return `Professional tech product hero image for ${project.projectName} - ${project.description.substring(0, 100)}.
Modern application interface with clean, vibrant, colorful gradient backgrounds.
Sleek UI elements, icons, buttons, and visual design elements.
High quality digital product photography. Modern tech aesthetic.
IMPORTANT: No text, no words, no letters, no labels in the image - only visual design elements, icons, and interface mockups without readable text.`
}
