declare global {
  interface CustomJwtSessionClaims {
    role?: string;
  }

  interface Window {
    Clerk?: {
      session?: {
        getToken: () => Promise<string | null>;
      };
    };
  }
}

export {};