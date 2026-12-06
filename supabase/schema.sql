-- Salon Haute Horlogerie — tables Supabase (à brancher plus tard ; non exécuté à ce jour).
-- Prérequis : le schéma du CRM existant (Maison 2K - CRM/supabase-schema.sql) est déjà installé :
-- il fournit public.clients, public.equipe, est_equipe() et est_gerant().
-- Rôle 'gerant' = Direction ; rôle 'vendeur' = Client Advisor.
-- Le script peut être relancé sans perte de données.

-- Profil horloger du client (sur la fiche client existante) ---------------------------
alter table public.clients add column if not exists niveau text not null default 'prospect';
alter table public.clients add column if not exists budget_moyen numeric(14,2);
alter table public.clients add column if not exists poignet_mm integer;
alter table public.clients add column if not exists metaux text[] not null default '{}';
alter table public.clients add column if not exists complications text[] not null default '{}';
alter table public.clients add column if not exists boitier text;
alter table public.clients add column if not exists conseiller text;
alter table public.clients add column if not exists wishlist text[] not null default '{}';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'clients_niveau_check') then
    alter table public.clients add constraint clients_niveau_check check (niveau in ('collectionneur','vip','prospect'));
  end if;
end $$;
grant insert (niveau, budget_moyen, poignet_mm, metaux, complications, boitier, conseiller, wishlist) on public.clients to authenticated;
grant update (niveau, budget_moyen, poignet_mm, metaux, complications, boitier, conseiller, wishlist) on public.clients to authenticated;

-- Coffre-fort ---------------------------------------------------------------------------
create table if not exists public.pieces (
  id               uuid primary key default gen_random_uuid(),
  marque           text not null,
  modele           text not null,
  reference        text not null,
  serie            text,
  annee            integer,
  materiau         text,
  diametre_mm      numeric(4,1),
  etat             text not null default 'neuf' check (etat in ('neuf','pre_owned')),
  boite            boolean not null default false,
  papiers          boolean not null default false,
  prix_vente       numeric(14,2),
  statut           text not null default 'coffre' check (statut in ('coffre','reserve','sourcing','vendu')),
  authentification text not null default 'a_faire' check (authentification in ('verifiee','en_cours','a_faire')),
  client_id        uuid references public.clients(id) on delete set null,
  entree_le        date not null default current_date,
  vendu_le         date,
  cree_par         uuid default auth.uid() references auth.users(id) on delete set null
);
create unique index if not exists pieces_serie_unique on public.pieces (marque, serie) where serie is not null and serie <> '';

-- Prix d'achat : table à part, lisible et modifiable par la direction seulement.
-- (Une colonne masquée à l'écran resterait lisible par l'API : la séparation est la vraie protection.)
create table if not exists public.pieces_achat (
  piece_id   uuid primary key references public.pieces(id) on delete cascade,
  prix_achat numeric(14,2)
);

-- Pipeline d'acquisition ------------------------------------------------------------------
create table if not exists public.acquisitions (
  id        uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  demande   text not null,
  budget    numeric(14,2),
  etape     text not null default 'demande' check (etape in ('demande','sourcing','authentification','salon','vendu')),
  piece_id  uuid references public.pieces(id) on delete set null,
  rdv_le    timestamptz,
  cree_le   timestamptz not null default now(),
  maj_le    timestamptz not null default now(),
  cree_par  uuid default auth.uid() references auth.users(id) on delete set null
);

-- Flux d'activité (sans données sensibles : un texte court)
create table if not exists public.activites (
  id    bigint generated always as identity primary key,
  type  text not null,
  texte text not null,
  quand timestamptz not null default now(),
  qui   uuid default auth.uid()
);

-- Sécurité -----------------------------------------------------------------------------------
alter table public.pieces       enable row level security;
alter table public.pieces_achat enable row level security;
alter table public.acquisitions enable row level security;
alter table public.activites    enable row level security;

drop policy if exists pieces_lire on public.pieces;
drop policy if exists pieces_ecrire on public.pieces;
drop policy if exists pieces_modifier on public.pieces;
drop policy if exists pieces_supprimer on public.pieces;
create policy pieces_lire      on public.pieces for select to authenticated using (public.est_equipe());
create policy pieces_ecrire    on public.pieces for insert to authenticated with check (public.est_equipe());
create policy pieces_modifier  on public.pieces for update to authenticated using (public.est_equipe()) with check (public.est_equipe());
create policy pieces_supprimer on public.pieces for delete to authenticated using (public.est_gerant());

drop policy if exists achat_direction on public.pieces_achat;
create policy achat_direction on public.pieces_achat for all to authenticated using (public.est_gerant()) with check (public.est_gerant());

drop policy if exists acq_lire on public.acquisitions;
drop policy if exists acq_ecrire on public.acquisitions;
drop policy if exists acq_modifier on public.acquisitions;
drop policy if exists acq_supprimer on public.acquisitions;
create policy acq_lire      on public.acquisitions for select to authenticated using (public.est_equipe());
create policy acq_ecrire    on public.acquisitions for insert to authenticated with check (public.est_equipe());
create policy acq_modifier  on public.acquisitions for update to authenticated using (public.est_equipe()) with check (public.est_equipe());
create policy acq_supprimer on public.acquisitions for delete to authenticated using (public.est_gerant());

drop policy if exists act_lire on public.activites;
drop policy if exists act_ecrire on public.activites;
create policy act_lire   on public.activites for select to authenticated using (public.est_equipe());
create policy act_ecrire on public.activites for insert to authenticated with check (public.est_equipe());

revoke all on public.pieces, public.pieces_achat, public.acquisitions, public.activites from anon, authenticated, public;
grant select, insert, update, delete on public.pieces to authenticated;
grant select, insert, update, delete on public.pieces_achat to authenticated;
grant select, insert, update, delete on public.acquisitions to authenticated;
grant select, insert on public.activites to authenticated;
grant usage on sequence public.activites_id_seq to authenticated;
