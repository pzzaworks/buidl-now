// The studio behind Buidl Now!, shared by the JSON-LD graph and the page
// metadata. The @id is the same on every pzzaworks site, so search engines
// merge it into one studio entity: the full Organization node lives on
// pzza.works; this site carries a compact node with the same @id.

export const studioUrl = "https://pzza.works";
export const creatorUrl = studioUrl;
export const repositoryUrl = "https://github.com/pzzaworks/buidl-now";

export const publisherName = "pzzaworks";
export const creatorName = publisherName;

export const organizationId = `${studioUrl}/#organization`;

export const organizationNode = {
  "@type": "Organization",
  "@id": organizationId,
  name: publisherName,
  url: studioUrl,
  logo: `${studioUrl}/icon-512.png`,
  sameAs: ["https://github.com/pzzaworks", "https://x.com/pzzaworks"],
} as const;

export const organizationRef = { "@id": organizationId } as const;
