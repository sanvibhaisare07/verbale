# Deployment checklist

1. Create a staging Supabase project. Run the migration from [DATABASE.md](DATABASE.md). Enable email-link authentication and configure the site origin and exact allowed redirect URLs.
2. Import the GitHub repository into Vercel as a Next.js project. Use Node 24, npm ci and npm run build. Configure environment variables from .env.example individually for each environment. Copy the two public Supabase values. Keep the service-role key server-side. APP_URL documents the expected origin. The browser returns to its own origin.
3. Leave AI_DAILY_LIMIT at zero until API spending is authorised. Then configure OPENAI_API_KEY, a model supporting strict structured output, and an integer daily quota per user. Set independent project spending controls. Requests send the exercise and learner text to the model provider. Audio is never sent to that endpoint.
4. Run all checks in [TESTING.md](TESTING.md), including the editorial release gate and cloud isolation checks. Use staging accounts on two devices. Test backups, cross-device draft conflicts and playback after sign-out. Verify HTTPS, redirects, server logs and quota errors.
5. After release checks pass, apply the reviewed migration to production, configure the production origin, deploy main, and repeat smoke checks. Preserve the existing database when reverting a frontend deployment.

No live project is configured in this checkout. No production URL or backup retention is verified. Hosting, email, database traffic, storage, egress and model calls may incur charges. Check the respective account quotas and billing dashboards before enabling them.
