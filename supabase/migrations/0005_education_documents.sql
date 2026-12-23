-- ===========================================================================
-- 0005_education_documents.sql : Justificatifs PDF des formations/certifications
-- Ajoute une liste de documents (JSONB) sur chaque entrée `education`, crée le
-- bucket public `documents` et reprend les justificatifs déjà présents dans
-- `public/documents/`.
-- Ré-exécutable sans danger.
-- ===========================================================================

alter table public.education
  add column if not exists documents jsonb not null default '[]'::jsonb;

-- --- Reprise des justificatifs statiques existants --------------------------
update public.education
set documents = $$[
  {"label":"Attestation de réussite · Licence en Télécommunications et Informatique","action":"Voir l'attestation","href":"/documents/licence/attestation-de-reussite-esmt.pdf","issuer":"ESMT · Promotion 2026 · Spécialité Développement d'Applications Réparties"},
  {"label":"Relevé de notes · Semestre 6","action":"Voir le relevé","href":"/documents/licence/releve-de-notes-semestre-6.pdf","issuer":"ESMT · Année académique 2025-2026 · Mention Assez Bien"}
]$$::jsonb
where (title ilike 'Licence en Télécommunications et Informatique%' or title ilike 'Licence en Telecommunications et Informatique%')
  and documents = '[]'::jsonb;

update public.education
set documents = $$[
  {"label":"Diplôme du baccalauréat · Série S2","action":"Voir le diplôme","href":"/documents/bac/diplome-baccalaureat.pdf","issuer":"Université Cheikh Anta Diop de Dakar · Session 2023"},
  {"label":"Relevé de notes du baccalauréat · Série S2","action":"Voir le relevé","href":"/documents/bac/releve-de-notes-bac.pdf","issuer":"Office du baccalauréat · Session normale 2023 · Mention Passable"}
]$$::jsonb
where (title ilike 'Baccalauréat%' or title ilike 'Baccalaureat%')
  and documents = '[]'::jsonb;

update public.education
set documents = $$[
  {"label":"eCertificate · Agentic AI Certified Foundations Associate","action":"Voir le certificat","href":"/documents/certifications/oracle-certified-foundations-associate-agentic-ai.pdf","issuer":"Oracle University · 22 décembre 2026 · valable jusqu'au 22 décembre 2028"}
]$$::jsonb
where title ilike '%Agentic AI%'
  and documents = '[]'::jsonb;

update public.education
set documents = $$[
  {"label":"eCertificate · Oracle Cloud Infrastructure Certified AI Foundations Associate","action":"Voir le certificat","href":"/documents/certifications/oracle-cloud-infrastructure-ai-foundations-associate.pdf","issuer":"Oracle University · 14 décembre 2026 · valable jusqu'au 14 décembre 2028"}
]$$::jsonb
where title ilike '%Oracle Cloud Infrastructure%AI Foundations Associate%'
  and documents = '[]'::jsonb;

update public.education
set documents = $$[
  {"label":"Certificat CCNA : Switching, Routing and Wireless Essentials","action":"Voir le certificat","href":"/documents/certifications/ccna-switching-routing-wireless-essentials.pdf","issuer":"ESMT · Cisco Networking Academy · 15 mai 2025"}
]$$::jsonb
where (title ilike '%Switching, Routing%' or title ilike '%Switching Routing%')
  and documents = '[]'::jsonb;

update public.education
set documents = $$[
  {"label":"Certificat CCNAv7 : Introduction to Networks","action":"Voir le certificat","href":"/documents/certifications/ccna-introduction-to-networks.pdf","issuer":"Cisco Networking Academy · 21 août 2024"}
]$$::jsonb
where (title ilike '%Introduction aux réseaux%' or title ilike '%Introduction to Networks%')
  and documents = '[]'::jsonb;

-- --- Stockage des nouveaux PDF ----------------------------------------------
insert into storage.buckets (id, name, public)
values ('documents', 'documents', true)
on conflict (id) do nothing;

drop policy if exists public_read_portfolio_buckets on storage.objects;
create policy public_read_portfolio_buckets on storage.objects
  for select using (bucket_id in ('avatars', 'cv', 'projects', 'documents'));

drop policy if exists admin_insert_portfolio_buckets on storage.objects;
create policy admin_insert_portfolio_buckets on storage.objects
  for insert to authenticated with check (bucket_id in ('avatars', 'cv', 'projects', 'documents'));

drop policy if exists admin_update_portfolio_buckets on storage.objects;
create policy admin_update_portfolio_buckets on storage.objects
  for update to authenticated using (bucket_id in ('avatars', 'cv', 'projects', 'documents'));

drop policy if exists admin_delete_portfolio_buckets on storage.objects;
create policy admin_delete_portfolio_buckets on storage.objects
  for delete to authenticated using (bucket_id in ('avatars', 'cv', 'projects', 'documents'));
