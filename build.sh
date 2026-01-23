#!/bin/bash
# build.sh - Inject environment variables at build time

echo "🔧 Injecting environment variables into config.js..."

# Create config.js with actual values from environment variables
cat > public/js/config.js << EOF
// Supabase configuration - Generated at build time
export const supabaseConfig = {
  url: '${SUPABASE_URL}',
  anonKey: '${SUPABASE_ANON_KEY}'
};

export const uploadPassword = '${UPLOAD_PASSWORD}';
EOF

echo "✅ config.js generated successfully"
echo "Contents:"
cat public/js/config.js