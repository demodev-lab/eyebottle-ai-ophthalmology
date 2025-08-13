declare global {
  namespace NodeJS {
    interface ProcessEnv {
      // Supabase
      NEXT_PUBLIC_SUPABASE_URL: string;
      NEXT_PUBLIC_SUPABASE_ANON_KEY: string;
      SUPABASE_SERVICE_ROLE_KEY: string;
      SUPABASE_DATABASE_PASSWORD: string;
      
      // Clerk
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: string;
      CLERK_SECRET_KEY: string;
      CLERK_WEBHOOK_SECRET: string;
      
      // Email
      RESEND_API_KEY: string;
      
      // AI API Keys
      ANTHROPIC_API_KEY?: string;
      OPENAI_API_KEY?: string;
      GEMINI_API_KEY?: string;
      
      // Chatbot Settings
      CHATBOT_API_PROVIDER?: "anthropic" | "openai" | "gemini";
      CHATBOT_SYSTEM_PROMPT?: string;
    }
  }
}

export {};