const SITE_URL = String(process.env.SITE_URL || "https://dood.motivational.fun").replace(
  /\/$/,
  "",
);

const googleVerification = () =>
  String(process.env.GOOGLE_SITE_VERIFICATION || "").trim();

const googleVerificationMeta = () => {
  const token = googleVerification();
  if (!token) return "";
  return `<meta name="google-site-verification" content="${token.replace(/"/g, "")}" />`;
};

const schemaJson = () =>
  JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Dood",
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        email: "support@doodapp.io",
        telephone: "+919727059914",
        founder: {
          "@type": "Organization",
          name: "Jarvis",
          url: "https://jarvisverse.co",
        },
        sameAs: ["https://www.instagram.com/dood_app"],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Dood",
        url: SITE_URL,
        description:
          "Dood is a personal planner. Name a dream you will invest in, take an action that gives a result, and finish today’s to-dos.",
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en",
      },
      {
        "@type": "SoftwareApplication",
        name: "Dood",
        operatingSystem: "iOS, Android",
        applicationCategory: "LifestyleApplication",
        url: SITE_URL,
        image: `${SITE_URL}/logo.png`,
        description:
          "A personal planner for one person. Keep a dream, an action, and today’s to-dos apart.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        downloadUrl: [
          "https://apps.apple.com/in/app/dood/id6762270916",
          "https://play.google.com/store/apps/details?id=com.jarvis.dood",
        ],
      },
    ],
  });

const robotsTxt = () => `User-agent: *
Allow: /
Disallow: /api/
Disallow: /health

Sitemap: ${SITE_URL}/sitemap.xml
`;

const sitemapXml = () => {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${SITE_URL}/`, priority: "1.0", changefreq: "weekly" },
    { loc: `${SITE_URL}/privacy`, priority: "0.6", changefreq: "monthly" },
    { loc: `${SITE_URL}/terms`, priority: "0.6", changefreq: "monthly" },
    { loc: `${SITE_URL}/support`, priority: "0.6", changefreq: "monthly" },
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (item) => `  <url>
    <loc>${item.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
};

const pageHead = ({ title, description, path }) => {
  const url = `${SITE_URL}${path}`;
  return `  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta name="robots" content="index,follow,max-image-preview:large" />
  <link rel="canonical" href="${url}" />
  ${googleVerificationMeta()}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Dood" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE_URL}/logo.png" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${SITE_URL}/logo.png" />
  <link rel="icon" href="/logo.png" />
  <link rel="apple-touch-icon" href="/logo.png" />`;
};

module.exports = {
  SITE_URL,
  googleVerification,
  googleVerificationMeta,
  schemaJson,
  robotsTxt,
  sitemapXml,
  pageHead,
};
