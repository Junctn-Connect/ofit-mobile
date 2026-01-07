# Environment Variables Setup

To run this Tauri app, you need to set up your Supabase environment variables.

## Required Environment Variables

Create a `.env.local` file in the root of this project with the following variables:

```bash
# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Webhook URLs (optional - will use defaults if not set)
# These are used for AI-powered workout and food logging features
VITE_WORKOUT_WEBHOOK_URL=https://your-workout-webhook-url
VITE_FOOD_WEBHOOK_URL=https://your-food-webhook-url
```

## How to Get These Values

1. Go to your Supabase project dashboard
2. Navigate to Settings → API
3. Copy the "Project URL" for `VITE_SUPABASE_URL`
4. Copy the "anon public" key for `VITE_SUPABASE_ANON_KEY`

## Important Notes

- The variables must be prefixed with `VITE_` to be accessible in the frontend
- Never commit `.env.local` to version control
- The app will not work without these environment variables
