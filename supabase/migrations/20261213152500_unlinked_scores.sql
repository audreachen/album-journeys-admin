create or replace function public.rotation_unlinked_scores() returns table(stars int, total bigint) language sql stable security definer set search_path='' as $$
select (r.entry->>'rating')::int, count(*) from public.rotation_runs r
where public.is_fruit_stand_admin() and jsonb_array_length(r.entry->'ids')>0 and (r.entry->>'rating')::int between 1 and 5
and not exists (select 1 from public.generation_requests g join public.ai_generated_media m on m.request_id=g.id and m.kind='playlist' where g.user_id=r.user_id and g.id::text=r.entry->>'requestId') group by 1
$$;
revoke all on function public.rotation_unlinked_scores() from public,anon;
grant execute on function public.rotation_unlinked_scores() to authenticated;