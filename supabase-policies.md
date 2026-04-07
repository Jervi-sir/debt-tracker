create policy "Public read proofs"
on storage.objects
for select
to public
using (
bucket_id = 'proofs'
);
create policy "Anon upload proofs transaction proofs"
on storage.objects
for insert
to anon
with check (
bucket_id = 'proofs'
and (storage.foldername(name))[1] = 'transaction-proofs'
);
create policy "Anon update proofs transaction proofs"
on storage.objects
for update
to anon
using (
bucket_id = 'proofs'
and (storage.foldername(name))[1] = 'transaction-proofs'
)
with check (
bucket_id = 'proofs'
and (storage.foldername(name))[1] = 'transaction-proofs'
);
create policy "Anon delete proofs transaction proofs"
on storage.objects
for delete
to anon
using (
bucket_id = 'proofs'
and (storage.foldername(name))[1] = 'transaction-proofs'
);
