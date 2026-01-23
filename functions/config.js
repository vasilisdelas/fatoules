// This function serves the config with environment variables

export async function onRequest(context) {
  const { env } = context;

  // Generate config.js content with environment variables
  const configContent = `
// Supabase configuration - Injected by Cloudflare Pages Function
export const supabaseConfig = {
  url: '${env.SUPABASE_URL || ""}',
  anonKey: '${env.SUPABASE_ANON_KEY || ""}'
};

export const uploadPassword = '${env.UPLOAD_PASSWORD || ""}';
`;

  return new Response(configContent, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=3600", // Cache for 1 hour
    },
  });
}
