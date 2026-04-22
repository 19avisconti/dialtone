-- Users: read and update own row
create policy "Users can read own row"
  on public.users for select
  using (auth.uid() = id);

create policy "Users can update own row"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Businesses: full CRUD by owner
create policy "Users can read own businesses"
  on public.businesses for select
  using (auth.uid() = user_id);

create policy "Users can insert own businesses"
  on public.businesses for insert
  with check (auth.uid() = user_id);

create policy "Users can update own businesses"
  on public.businesses for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own businesses"
  on public.businesses for delete
  using (auth.uid() = user_id);

-- Calls: read by business owner (join through businesses)
create policy "Users can read calls for own businesses"
  on public.calls for select
  using (
    exists (
      select 1 from public.businesses
      where businesses.id = calls.business_id
      and businesses.user_id = auth.uid()
    )
  );
