import type { Education, EducationDocument } from "@/lib/types";

/**
 * Justificatifs publics (PDF) rattachés aux formations et certifications.
 *
 * Les fichiers vivent dans `public/documents/` : ils sont donc servis par le
 * site lui-même et ne dépendent pas de Supabase Storage. Le rapprochement se
 * fait sur l'intitulé de la formation (insensible à la casse et aux accents),
 * afin de rester compatible avec les données gérées en base.
 */
const RULES: { match: RegExp; documents: EducationDocument[] }[] = [
  {
    match: /^licence en telecommunications et informatique/,
    documents: [
      {
        label: "Attestation de réussite · Licence en Télécommunications et Informatique",
        action: "Voir l'attestation",
        href: "/documents/licence/attestation-de-reussite-esmt.pdf",
        issuer: "ESMT · Promotion 2026 · Spécialité Développement d'Applications Réparties",
      },
      {
        label: "Relevé de notes · Semestre 6",
        action: "Voir le relevé",
        href: "/documents/licence/releve-de-notes-semestre-6.pdf",
        issuer: "ESMT · Année académique 2025-2026 · Mention Assez Bien",
      },
    ],
  },
  {
    match: /^baccalaureat/,
    documents: [
      {
        label: "Diplôme du baccalauréat · Série S2",
        action: "Voir le diplôme",
        href: "/documents/bac/diplome-baccalaureat.pdf",
        issuer: "Université Cheikh Anta Diop de Dakar · Session 2023",
      },
      {
        label: "Relevé de notes du baccalauréat · Série S2",
        action: "Voir le relevé",
        href: "/documents/bac/releve-de-notes-bac.pdf",
        issuer: "Office du baccalauréat · Session normale 2023 · Mention Passable",
      },
    ],
  },
  {
    match: /agentic ai/,
    documents: [
      {
        label: "eCertificate · Agentic AI Certified Foundations Associate",
        action: "Voir le certificat",
        href: "/documents/certifications/oracle-certified-foundations-associate-agentic-ai.pdf",
        issuer: "Oracle University · 22 décembre 2026 · valable jusqu'au 22 décembre 2028",
      },
    ],
  },
  {
    match: /oracle cloud infrastructure/,
    documents: [
      {
        label: "eCertificate · Oracle Cloud Infrastructure Certified AI Foundations Associate",
        action: "Voir le certificat",
        href: "/documents/certifications/oracle-cloud-infrastructure-ai-foundations-associate.pdf",
        issuer:
          "Oracle University · 14 décembre 2026 · valable jusqu'au 14 décembre 2028",
      },
    ],
  },
  {
    match: /switching,? routing/,
    documents: [
      {
        label: "Certificat CCNA : Switching, Routing and Wireless Essentials",
        action: "Voir le certificat",
        href: "/documents/certifications/ccna-switching-routing-wireless-essentials.pdf",
        issuer: "ESMT · Cisco Networking Academy · 15 mai 2025",
      },
    ],
  },
  {
    match: /introduction (aux reseaux|to networks)/,
    documents: [
      {
        label: "Certificat CCNAv7 : Introduction to Networks",
        action: "Voir le certificat",
        href: "/documents/certifications/ccna-introduction-to-networks.pdf",
        issuer: "Cisco Networking Academy · 21 août 2024",
      },
    ],
  },
];

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Renvoie les justificatifs associés à une formation (le cas échéant). */
export function getEducationDocuments(education: Education): EducationDocument[] {
  // Dès que la colonne `documents` existe (migration 0005), elle fait foi
  // (même vide), ce qui permet de gérer les PDF depuis l'admin.
  if (Array.isArray(education.documents)) return education.documents;
  const title = normalize(education.title);
  return RULES.find((rule) => rule.match.test(title))?.documents ?? [];
}
