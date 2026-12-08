-- EPREL (официальный реестр энергоэтикеток ЕС): модели техники с официальными данными этикетки.
-- Заполняет scripts/eprel/import.mjs (ночью, ≤ 4 запроса/с). product_id — наш товар, если код модели совпал.
-- Новые модели (которых нет в Icecat) потом создаются из этой таблицы порциями.
create table if not exists public.eprel_models (
  reg_no            text primary key,                 -- eprelRegistrationNumber
  product_group     text not null,                    -- dishwashers2019, washingmachines2019…
  brand             text not null,                    -- supplierOrTrademark
  model             text not null,                    -- modelIdentifier
  model_norm        text not null,                    -- только A-Z0-9, для сравнения
  energy_class      text,
  energy_class_range text,
  on_market_start   date,
  width_cm          numeric, height_cm numeric, depth_cm numeric,
  data              jsonb not null default '{}'::jsonb, -- остальные поля этикетки (зависят от группы)
  product_id        bigint references public.products(id) on delete set null,
  updated_at        timestamptz not null default now()
);
create index if not exists eprel_models_norm_idx on public.eprel_models (model_norm);
create index if not exists eprel_models_product_idx on public.eprel_models (product_id) where product_id is not null;
create index if not exists eprel_models_group_brand_idx on public.eprel_models (product_group, brand);

alter table public.eprel_models enable row level security;
drop policy if exists eprel_models_read on public.eprel_models;
create policy eprel_models_read on public.eprel_models for select to anon, authenticated using (true);
grant select on public.eprel_models to anon, authenticated;
grant all on public.eprel_models to service_role;
