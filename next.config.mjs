const security = [
  // Stops other sites from framing the wallet and tricking people into tapping (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];
const cache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];

export default {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: security },
      { source: "/flags/:file*", headers: cache },
      { source: "/:file(.*\\.svg)", headers: cache },
    ];
  },
};
