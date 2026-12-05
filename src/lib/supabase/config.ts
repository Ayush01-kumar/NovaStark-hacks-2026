const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(
  projectUrl && publishableKey && !projectUrl.includes("your-project") && !publishableKey.includes("your-supabase-publishable-key"),
);
