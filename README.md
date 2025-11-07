# Hackathon PRFAQ Generator

An interactive demo application that generates creative hackathon project ideas using AI. Built for the joint hackathon with Fal, showcasing the power of DigitalOcean, Fal, and Anthropic working together.

## Features

- 🎯 **Interactive Team Configuration**: Choose team count and mix custom/auto-generated team names
- 🤖 **AI-Powered Ideas**: Generate creative project concepts using Anthropic Claude via DO Serverless Inference
- 🎨 **Image Generation**: Create visual representations using Fal's flux/schnell model
- 🏆 **Winner Selection**: Random winner badges for added fun
- ✨ **Confetti Celebration**: Visual feedback when generation completes
- 🔄 **Regeneration**: Regenerate individual projects on the fly
- 📤 **Sharing**: Share results via link, screenshot, or social media
- 🎭 **Devpost-Style UI**: Familiar hackathon project gallery layout

## Tech Stack

- **Frontend**: Next.js 14 with TypeScript and TailwindCSS
- **AI Models**:
  - Anthropic Claude (via DO Serverless Inference) for text generation
  - Fal flux/schnell (via DO Serverless Inference) for image generation
- **Hosting**: DigitalOcean App Platform
- **Infrastructure**: Nvidia-powered DO Gradient AI Platform

## Local Development

### Prerequisites

- Node.js 18+ and npm
- DigitalOcean Serverless Inference API key
- Access to Anthropic and Fal models via DO

### Setup

1. Clone the repository:
\`\`\`bash
git clone <your-repo-url>
cd fal_demo
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Create environment file:
\`\`\`bash
cp .env.local.example .env.local
\`\`\`

4. Configure your environment variables in \`.env.local\`:
\`\`\`
DO_API_KEY=your_digitalocean_api_key
\`\`\`
Note: The inference endpoint is fixed at \`https://inference.do-ai.run\` and doesn't need configuration.

5. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Deployment to DigitalOcean App Platform

### Option 1: Via GitHub (Recommended)

1. Push your code to GitHub:
\`\`\`bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/fal_demo.git
git push -u origin main
\`\`\`

2. In DO App Platform:
   - Click "Create App"
   - Connect your GitHub repository
   - Configure environment variable:
     - \`DO_API_KEY\` (Secret) - Your Serverless Inference API key
   - Deploy!

### Option 2: Using doctl CLI

1. Install doctl and authenticate:
\`\`\`bash
brew install doctl  # or your package manager
doctl auth init
\`\`\`

2. Update \`.do/app.yaml\` with your GitHub repo details

3. Deploy:
\`\`\`bash
doctl apps create --spec .do/app.yaml
\`\`\`

## Demo Flow

Perfect for live presentations:

1. **Introduction** (30 seconds)
   - "Today we're generating hackathon PRFAQs using AI"
   - "Powered by DO, Fal, and Anthropic on Nvidia infrastructure"

2. **Audience Interaction** (1 minute)
   - Ask: "How many teams are competing today?"
   - Ask: "Any team names you want to see?"
   - Fill in the form live

3. **Generation** (30 seconds)
   - Click "Generate Hackathon Projects"
   - Show loading state
   - Watch projects appear

4. **Results Review** (1-2 minutes)
   - Scroll through generated projects
   - Read out funny project ideas
   - Point out winner badges
   - Demonstrate regeneration feature

5. **Technical Callouts**
   - "Ideas from Claude via DO Serverless Inference"
   - "Images from Fal's flux/schnell model"
   - "All running on DO's Nvidia-powered infrastructure"
   - "Deployed on DO App Platform"

## Project Structure

\`\`\`
fal_demo/
├── app/
│   ├── api/
│   │   ├── generate-ideas/    # Anthropic integration
│   │   └── generate-images/   # Fal integration
│   ├── components/
│   │   ├── InputForm.tsx      # Team configuration
│   │   ├── ProjectCard.tsx    # Individual project display
│   │   ├── ProjectGrid.tsx    # Gallery layout
│   │   ├── LoadingState.tsx   # Loading skeletons
│   │   └── ShareButtons.tsx   # Share functionality
│   ├── lib/
│   │   └── do-inference.ts    # DO API client
│   ├── globals.css            # Styles & animations
│   ├── layout.tsx
│   └── page.tsx               # Main app orchestration
├── .do/
│   └── app.yaml              # DO App Platform config
└── public/
    └── devpost.png           # Design reference
\`\`\`

## API Endpoints

### POST /api/generate-ideas
Generates project ideas for teams using Anthropic Claude.

**Request:**
\`\`\`json
{
  "teamCount": 5,
  "teamNames": ["Real Team", null, "Another Team", null, null]
}
\`\`\`

**Response:**
\`\`\`json
{
  "projects": [
    {
      "teamName": "Real Team",
      "projectName": "AI Sock Matcher",
      "tagline": "Never lose a sock again",
      "description": "...",
      "techStack": ["React", "TensorFlow", "IoT"],
      "whyItWins": "Revolutionary laundry tech"
    }
  ]
}
\`\`\`

### POST /api/generate-images
Generates project visualization using Fal flux/schnell.

**Request:**
\`\`\`json
{
  "project": {
    "teamName": "...",
    "projectName": "...",
    "tagline": "...",
    "description": "..."
  }
}
\`\`\`

**Response:**
\`\`\`json
{
  "imageUrl": "https://..."
}
\`\`\`

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| \`DO_API_KEY\` | DigitalOcean Serverless Inference API key | Yes |
| \`NODE_ENV\` | Node environment (production/development) | No |

**Note:** The inference endpoint is hardcoded to \`https://inference.do-ai.run\` (DO's standard endpoint).

## Customization

### Adjust AI Creativity

Edit \`app/lib/do-inference.ts\`:
- Modify \`systemPrompt\` for different project styles
- Adjust \`max_tokens\` for longer/shorter descriptions
- Change image prompts in \`createImagePrompt()\`

### Change Color Scheme

Edit \`tailwind.config.ts\`:
- Update \`primary\`, \`accent\`, and \`success\` colors
- Modify gradient backgrounds in \`app/page.tsx\`

### Adjust Winner Percentage

Edit \`app/page.tsx\` line 37:
\`\`\`typescript
const winnerCount = Math.max(1, Math.floor(generatedProjects.length * 0.2)) // 20% winners
\`\`\`

## Troubleshooting

**Images not generating:**
- Verify \`DO_INFERENCE_ENDPOINT\` includes Fal access
- Check API key permissions
- Review browser console for errors

**API timeouts:**
- Reduce team count for faster generation
- Check DO Serverless Inference quota
- Increase timeout in \`do-inference.ts\`

**Build errors:**
- Run \`npm install\` to ensure dependencies
- Check Node.js version (18+)
- Clear \`.next\` cache: \`rm -rf .next\`

## License

MIT

## Demo Credits

Built for the Fal x DigitalOcean Hackathon Demo
Showcasing partnerships with Fal, Nvidia, and Anthropic
