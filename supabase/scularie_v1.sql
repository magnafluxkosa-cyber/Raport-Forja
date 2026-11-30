-- SCULĂRIE v1 — tabele noi, prefix scl_. Nu modifică nimic existent.
-- Scriere: admin sau utilizatori cu drept de adăugare/editare pe pagina 'scularie'.
-- Citire: orice utilizator autentificat. Ștergere: doar admin. Istoricul nu se editează (doar admin).

create or replace function public.scl_can_write() returns boolean
language sql stable set search_path = public as $$
  select coalesce(rf_is_admin(), false) or exists (
    select 1 from user_page_permissions p
    where lower(coalesce(p.page_key,'')) = 'scularie'
      and (coalesce(p.can_add,false) or coalesce(p.can_edit,false))
      and (lower(coalesce(p.email,'')) = rf_current_email() or p.user_id = auth.uid())
  );
$$;

create table public.scl_articole (
  id            bigint generated always as identity primary key,
  cod           text unique not null,
  denumire      text not null,
  categorie     text not null check (categorie in
                ('matrita','port_piesa','corp_stanta','placa_taietoare','poanson',
                 'port_matrita','calibru','componenta','consumabil','scula_mana')),
  urmarire      text not null default 'bucata' check (urmarire in ('bucata','cantitate')),
  repere        text[] not null default '{}',
  pozitie       text check (pozitie in ('sup','inf')),
  um            text not null default 'buc',
  stoc_minim    numeric not null default 0,
  furnizor      text,
  cod_furnizor  text,
  desen         text,
  criticitate   int,
  prag_verif_piese int,
  inaltime_min  numeric,
  limita_piese  int,
  activ         boolean not null default true,
  obs           text,
  created_at    timestamptz not null default now(),
  created_by    text default rf_current_email()
);

create table public.scl_scule (
  id            bigint generated always as identity primary key,
  cod_unic      text unique not null,          -- ex. 418-2091-S-M1, PP-106-1625-II
  articol_id    bigint not null references public.scl_articole(id),
  reper         text,
  litera        text,                          -- marcajul matriței (M, N, U ...)
  pozitie       text check (pozitie in ('sup','inf')),
  nr_serie      text,                          -- ex. 'II', 'Corp 3'
  inaltime      numeric,                       -- înălțimea curentă, mm
  stare         text not null default 'sculărie' check (stare in
                ('sculărie','rezervă','montată','la regravat','la reparat','necesită mentenanță','casată')),
  locatie       text,                          -- ciocan / raft
  parinte_id    bigint references public.scl_scule(id),
  obs           text,
  created_at    timestamptz not null default now(),
  created_by    text default rf_current_email()
);
create index scl_scule_reper_idx on public.scl_scule (reper);

create table public.scl_evenimente (
  id            bigint generated always as identity primary key,
  data          timestamptz not null default now(),
  scula_id      bigint not null references public.scl_scule(id),
  tip           text not null check (tip in
                ('inventar','intrare','asamblare','dezasamblare','predare_forja','rezerva',
                 'montare','demontare','necesita_mentenanta','mentenanta_efectuata',
                 'verificare','trimis_regravare','primit_regravare','reparatie',
                 'schimb_componenta','masurare','casare','corectie')),
  utilaj        text,
  reper         text,
  parinte_id    bigint references public.scl_scule(id),
  piese         int,
  inaltime_inainte numeric,
  inaltime_dupa    numeric,
  rezultat      text check (rezultat in ('OK','NOK')),
  masuratori    jsonb,
  operator      text not null default rf_current_email(),
  obs           text,
  created_at    timestamptz not null default now()
);
create index scl_evenimente_scula_idx on public.scl_evenimente (scula_id, data desc);
create index scl_evenimente_reper_idx on public.scl_evenimente (reper, data desc);

create table public.scl_stoc_miscari (
  id            bigint generated always as identity primary key,
  data          timestamptz not null default now(),
  articol_id    bigint not null references public.scl_articole(id),
  cantitate     numeric not null,
  motiv         text not null check (motiv in ('inventar','receptie','consum','retur','casare','corectie')),
  scula_id      bigint references public.scl_scule(id),
  eveniment_id  bigint references public.scl_evenimente(id),
  document      text,
  operator      text not null default rf_current_email(),
  obs           text
);
create index scl_stoc_articol_idx on public.scl_stoc_miscari (articol_id);

create table public.scl_bom (
  parinte_articol_id bigint not null references public.scl_articole(id),
  copil_articol_id   bigint not null references public.scl_articole(id),
  cantitate     numeric not null default 1,
  grupa         text,
  primary key (parinte_articol_id, copil_articol_id)
);

-- Vederi calculate (respectă drepturile celui care citește)
create view public.scl_v_scule with (security_invoker = true) as
  with ult_regr as (
    select scula_id, max(data) d from public.scl_evenimente
    where tip in ('primit_regravare','inventar') group by scula_id),
  ult_verif as (
    select scula_id, max(data) d from public.scl_evenimente
    where tip in ('verificare','mentenanta_efectuata','inventar') group by scula_id)
  select s.*, a.cod as articol_cod, a.denumire as articol, a.categorie,
         a.inaltime_min, a.limita_piese, a.prag_verif_piese,
         coalesce((select sum(e.piese) from public.scl_evenimente e where e.scula_id=s.id and e.tip='demontare'),0) as piese_total,
         coalesce((select sum(e.piese) from public.scl_evenimente e where e.scula_id=s.id and e.tip='demontare'
                   and e.data > coalesce((select d from ult_regr r where r.scula_id=s.id),'-infinity')),0) as piese_de_la_regravare,
         coalesce((select sum(e.piese) from public.scl_evenimente e where e.scula_id=s.id and e.tip='demontare'
                   and e.data > coalesce((select d from ult_verif v where v.scula_id=s.id),'-infinity')),0) as piese_de_la_verificare,
         (select count(*) from public.scl_evenimente e where e.scula_id=s.id and e.tip='primit_regravare') as nr_regravari,
         (select max(e.data) from public.scl_evenimente e where e.scula_id=s.id) as ultima_miscare
  from public.scl_scule s join public.scl_articole a on a.id=s.articol_id;

create view public.scl_v_stoc with (security_invoker = true) as
  select a.id, a.cod, a.denumire, a.categorie, a.um, a.stoc_minim, a.furnizor, a.cod_furnizor,
         coalesce(sum(m.cantitate),0) as stoc,
         coalesce(sum(m.cantitate),0) < a.stoc_minim as de_comandat
  from public.scl_articole a left join public.scl_stoc_miscari m on m.articol_id=a.id
  where a.urmarire='cantitate' group by a.id;

-- RLS
alter table public.scl_articole     enable row level security;
alter table public.scl_scule        enable row level security;
alter table public.scl_evenimente   enable row level security;
alter table public.scl_stoc_miscari enable row level security;
alter table public.scl_bom          enable row level security;

create policy scl_articole_select on public.scl_articole for select to authenticated using ((select auth.uid()) is not null);
create policy scl_articole_insert on public.scl_articole for insert to authenticated with check ((select public.scl_can_write()));
create policy scl_articole_update on public.scl_articole for update to authenticated using ((select public.scl_can_write())) with check ((select public.scl_can_write()));
create policy scl_articole_delete on public.scl_articole for delete to authenticated using ((select rf_is_admin()));

create policy scl_scule_select on public.scl_scule for select to authenticated using ((select auth.uid()) is not null);
create policy scl_scule_insert on public.scl_scule for insert to authenticated with check ((select public.scl_can_write()));
create policy scl_scule_update on public.scl_scule for update to authenticated using ((select public.scl_can_write())) with check ((select public.scl_can_write()));
create policy scl_scule_delete on public.scl_scule for delete to authenticated using ((select rf_is_admin()));

create policy scl_evenimente_select on public.scl_evenimente for select to authenticated using ((select auth.uid()) is not null);
create policy scl_evenimente_insert on public.scl_evenimente for insert to authenticated with check ((select public.scl_can_write()));
create policy scl_evenimente_update on public.scl_evenimente for update to authenticated using ((select rf_is_admin())) with check ((select rf_is_admin()));
create policy scl_evenimente_delete on public.scl_evenimente for delete to authenticated using ((select rf_is_admin()));

create policy scl_stoc_select on public.scl_stoc_miscari for select to authenticated using ((select auth.uid()) is not null);
create policy scl_stoc_insert on public.scl_stoc_miscari for insert to authenticated with check ((select public.scl_can_write()));
create policy scl_stoc_update on public.scl_stoc_miscari for update to authenticated using ((select rf_is_admin())) with check ((select rf_is_admin()));
create policy scl_stoc_delete on public.scl_stoc_miscari for delete to authenticated using ((select rf_is_admin()));

create policy scl_bom_select on public.scl_bom for select to authenticated using ((select auth.uid()) is not null);
create policy scl_bom_insert on public.scl_bom for insert to authenticated with check ((select public.scl_can_write()));
create policy scl_bom_update on public.scl_bom for update to authenticated using ((select public.scl_can_write())) with check ((select public.scl_can_write()));
create policy scl_bom_delete on public.scl_bom for delete to authenticated using ((select rf_is_admin()));

revoke all on function public.scl_can_write() from anon;
