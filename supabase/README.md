# Supabase setup

The website calls the already-deployed `ai-proxy` and `admin-actions` Edge Functions. They read `GROQ_API_KEY` and `BREDUCK_ADMIN_PASSWORD` from Supabase secrets. The static site must not contain either secret or a service-role key.

1. In the Supabase Dashboard for this project, open **Edge Functions → Secrets** and confirm these names exist:
   - `GROQ_API_KEY`
   - `BREDUCK_ADMIN_PASSWORD`
2. From the repository root, link the Supabase CLI to project `fnkqhzlqyywxqbeqgqfn` if it is not already linked:
   ```sh
   supabase login
   supabase link --project-ref fnkqhzlqyywxqbeqgqfn
   ```
3. Apply database changes for rate limits, atomic like counts, the globally shared site theme, and replies on the secret page. Anonymous message submissions use the existing `submit_anon_message` RPC:
   ```sh
   supabase db push --remote
   ```

The `#secret` page is an unlisted route, not a password-protected area. Anyone with its link can view and submit replies; do not use it for sensitive messages.
4. Deploy the admin function after changing its source:
   ```sh
   supabase functions deploy admin-actions --remote=fnkqhzlqyywxqbeqgqfn --use-api --no-verify-jwt
   ```

The website's public config contains only the Supabase URL and anon key. Keep all private values in Supabase Edge Function secrets; GitHub Pages publishes every browser asset publicly.

The `ai-proxy` function uses current Groq production models. To deploy its source after changing it, preserve the public-function JWT setting:

```sh
supabase functions deploy ai-proxy --remote=fnkqhzlqyywxqbeqgqfn --use-api --no-verify-jwt
```
