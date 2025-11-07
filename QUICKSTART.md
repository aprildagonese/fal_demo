# Quick Start Guide

## 1. Set Up Environment Variables

Create a `.env.local` file in the project root:

```bash
cp .env.local.example .env.local
```

Then edit `.env.local` and add your API key:

```
DO_API_KEY=your_digitalocean_api_key_here
```

Note: The inference endpoint is fixed at `https://inference.do-ai.run` and doesn't need configuration.

## 2. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 3. Test the Application

1. Enter the number of teams (e.g., 5)
2. Optionally provide custom team names
3. Click "Generate Hackathon Projects"
4. Watch as AI generates creative project ideas and images!

## 4. Demo Tips

For a live presentation:

- **Keep it snappy**: Use 3-5 teams for faster generation
- **Engage the audience**: Ask for team names from the crowd
- **Show the tech**: Point out the loading states, animations, and confetti
- **Explain the stack**: Mention DO, Fal, Anthropic, and Nvidia infrastructure
- **Regenerate live**: Show the regeneration feature on a specific project
- **Share results**: Demonstrate the share/screenshot buttons

## How It Works

The application uses DigitalOcean's Serverless Inference API at `https://inference.do-ai.run`:

### For Anthropic (Claude):
- Uses `/v1/chat/completions` endpoint
- Model: `anthropic-claude-sonnet-4` (Claude Sonnet 4)
- Generates team names and project ideas

### For Fal (Flux Image Generation):
- Uses `/v1/async-invoke` endpoint with polling
- Models: `fal-ai/flux/schnell` (default) or `fal-ai/fast-sdxl`
- Generates project visualization images

Make sure your API key has access to both Anthropic and Fal models.

## Troubleshooting

**Environment variables not loading?**
- Restart the dev server after editing `.env.local`
- Make sure the file is named exactly `.env.local` (not `.env.local.txt`)

**API errors?**
- Check your DO_API_KEY is valid
- Ensure you've opted into the Serverless Inference public preview in DO console
- Verify your key has access to both Anthropic and Fal models
- Check browser console for detailed error messages

**Build failing?**
```bash
rm -rf .next
npm run build
```

## Next Steps

- Customize the color scheme in `tailwind.config.ts`
- Adjust AI prompts in `app/lib/do-inference.ts`
- Deploy to DO App Platform (see README.md)
- Add your own branding and styles

Happy hacking! 🚀
