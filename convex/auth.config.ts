const config = {
  providers: [
    {
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN || 'https://thankful-reptile-70.clerk.accounts.dev',
      applicationID: "convex",
    },
  ],
};

export default config;