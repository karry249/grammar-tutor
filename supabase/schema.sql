create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text check (role in ('student','instructor','admin')) default 'student',
  audience text[] default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create type if not exists public.question_type as enum ('mcq','cloze','select_preposition','match','true_false');
create type if not exists public.difficulty as enum ('easy','medium','hard');

create table if not exists public.topics (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  title text not null,
  description text,
  audience text[] not null default '{}'::text[],
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lessons (
  id uuid primary key default uuid_generate_v4(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  order_index int not null default 0,
  title text not null,
  excerpt text,
  content jsonb not null default '[]'::jsonb,
  estimated_minutes int,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default uuid_generate_v4(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  type public.question_type not null,
  prompt jsonb not null,
  explanation text,
  difficulty public.difficulty not null default 'easy',
  points int not null default 10,
  order_index int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.choices (
  id uuid primary key default uuid_generate_v4(),
  question_id uuid not null references public.questions(id) on delete cascade,
  label text not null,
  is_correct boolean not null default false,
  feedback text
);

create table if not exists public.attempts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  response jsonb,
  is_correct boolean,
  time_ms int,
  created_at timestamptz not null default now()
);

create table if not exists public.progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  status text check (status in ('not_started','in_progress','completed')) not null default 'not_started',
  score int not null default 0,
  best_streak int not null default 0,
  last_practiced_at timestamptz,
  unique (user_id, lesson_id)
);

create table if not exists public.levels (
  id serial primary key,
  name text not null,
  threshold_points int not null
);

create table if not exists public.points_ledger (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  source text not null,
  points int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.tags (
  id serial primary key,
  tag text unique not null
);
create table if not exists public.question_tags (
  question_id uuid references public.questions(id) on delete cascade,
  tag_id int references public.tags(id) on delete cascade,
  primary key (question_id, tag_id)
);

alter table public.profiles enable row level security;
alter table public.topics   enable row level security;
alter table public.lessons  enable row level security;
alter table public.questions enable row level security;
alter table public.choices   enable row level security;
alter table public.attempts  enable row level security;
alter table public.progress  enable row level security;
alter table public.tags      enable row level security;
alter table public.question_tags enable row level security;
alter table public.points_ledger enable row level security;
alter table public.levels enable row level security;

create or replace function public.is_admin(uid uuid) returns boolean language sql stable as $$
  select exists(select 1 from public.profiles p where p.id = uid and p.role = 'admin');
$$;

create or replace function public.is_instructor(uid uuid) returns boolean language sql stable as $$
  select exists(select 1 from public.profiles p where p.id = uid and p.role in ('instructor','admin'));
$$;

create policy "profiles_self_read" on public.profiles
  for select using ( auth.uid() = id or public.is_admin(auth.uid()) );
create policy "profiles_self_update" on public.profiles
  for update using ( auth.uid() = id );

create policy "topics_public_read" on public.topics
  for select using ( published or public.is_instructor(auth.uid()) );
create policy "topics_instructor_write" on public.topics
  for all using ( public.is_instructor(auth.uid()) ) with check ( true );

create policy "lessons_public_read" on public.lessons
  for select using ( published or public.is_instructor(auth.uid()) );
create policy "lessons_instructor_write" on public.lessons
  for all using ( public.is_instructor(auth.uid()) ) with check ( true );

create policy "questions_public_read" on public.questions
  for select using ( public.is_instructor(auth.uid()) or exists(
    select 1 from public.lessons l where l.id = questions.lesson_id and (l.published or public.is_instructor(auth.uid()))
  ));
create policy "questions_instructor_write" on public.questions
  for all using ( public.is_instructor(auth.uid()) ) with check ( true );

create policy "choices_public_read" on public.choices
  for select using ( true );
create policy "choices_instructor_write" on public.choices
  for all using ( public.is_instructor(auth.uid()) ) with check ( true );

create policy "attempts_owner_rw" on public.attempts
  for all using ( auth.uid() = user_id ) with check ( auth.uid() = user_id );

create policy "progress_owner_rw" on public.progress
  for all using ( auth.uid() = user_id ) with check ( auth.uid() = user_id );

create policy "tags_read" on public.tags for select using ( true );
create policy "tags_write" on public.tags for all using ( public.is_instructor(auth.uid()) ) with check ( true );

create policy "qtags_read" on public.question_tags for select using ( true );
create policy "qtags_write" on public.question_tags for all using ( public.is_instructor(auth.uid()) ) with check ( true );

create policy "points_read" on public.points_ledger for select using ( auth.uid() = user_id or public.is_admin(auth.uid()) );
create policy "points_write" on public.points_ledger for insert using ( auth.uid() = user_id ) with check ( auth.uid() = user_id );

create policy "levels_read" on public.levels for select using ( true );

-- seed
insert into public.topics (slug, title, description, audience, published)
values ('prepositions','Prepositions','Master place, time, and movement prepositions.', '{"middle","high","senior","college","ielts","pte"}', true)
on conflict (slug) do nothing;

insert into public.lessons (topic_id, order_index, title, excerpt, content, estimated_minutes, published)
select id, 1, 'Position vs Movement','Understand IN/ON/AT (place) and INTO/ONTO (movement).',
  jsonb_build_array(
    jsonb_build_object('type','h2','text','What is a preposition?'),
    jsonb_build_object('type','p','text','A preposition shows a relationship of a noun/pronoun to something else.'),
    jsonb_build_object('type','callout','kind','tip','text','After a preposition, verbs take the –ing (gerund) form.')
  ), 10, true from public.topics where slug='prepositions'
on conflict do nothing;

with l as (select id from public.lessons where title='Position vs Movement' limit 1)
insert into public.questions (lesson_id, type, prompt, explanation, difficulty, order_index, points)
select l.id, 'select_preposition',
  jsonb_build_object('text','Choose the correct preposition: The book is ___ the table.','options', jsonb_build_array('in','on','at')),
  'Use ON for surfaces (on the table).','easy',1,10 from l;

with q as (select id from public.questions order by created_at desc limit 1)
insert into public.choices (question_id,label,is_correct) select id,'in',false from q;
with q as (select id from public.questions order by created_at desc limit 1)
insert into public.choices (question_id,label,is_correct) select id,'on',true from q;
with q as (select id from public.questions order by created_at desc limit 1)
insert into public.choices (question_id,label,is_correct) select id,'at',false from q;

insert into public.levels (name, threshold_points) values
  ('Beginner', 0), ('Elementary', 200), ('Intermediate', 600), ('Advanced', 1200)
on conflict do nothing;
