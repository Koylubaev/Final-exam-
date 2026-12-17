create table reports (
  id bigint generated always as identity primary key,
  district text not null,
  aqi int not null check (aqi between 0 and 500),
  comment text,
  created_at timestamptz not null default now()
);
alter table reports enable row level security;
create policy "anyone can read" on reports for select to anon using (true);
create policy "anyone can add" on reports for insert to anon with check (true);
grant select, insert on reports to anon;
