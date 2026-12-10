// The people and organization behind Buidl Now!, shared by the JSON-LD graph
// and the page metadata. The @id values are the same on every pzzaworks site,
// so search engines merge them into one studio and one maker entity: the full
// Organization node lives on pzza.works and the full Person node on
// berkekiran.com; this site carries compact nodes with the same @ids.

export const studioUrl = "https://pzza.works";
export const creatorUrl = "https://berkekiran.com/";
export const repositoryUrl = "https://github.com/pzzaworks/buidl-now";

export const publisherName = "pzzaworks";
export const creatorName = "Berke Kiran";

export const organizationId = `${studioUrl}/#organization`;
export const personId = "https://berkekiran.com/#person";

export const organizationNode = {
  "@type": "Organization",
  "@id": organizationId,
  name: publisherName,
  url: studioUrl,
  logo: `${studioUrl}/icon-512.png`,
  sameAs: ["https://github.com/pzzaworks", "https://x.com/pzzaworks"],
} as const;

export const personNode = {
  "@type": "Person",
  "@id": personId,
  name: creatorName,
  alternateName: "Berke Kıran",
  url: creatorUrl,
} as const;

export const organizationRef = { "@id": organizationId } as const;
export const personRef = { "@id": personId } as const;
