// Supabase configuration
export const supabaseConfig = {
  url:
    import.meta.env?.SUPABASE_URL,
  anonKey:
    import.meta.env?.SUPABASE_ANON_KEY
};

export const uploadPassword = import.meta.env?.UPLOAD_PASSWORD;

