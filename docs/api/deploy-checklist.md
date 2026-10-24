# API production deploy checklist

One-time setup to take `/api/v1` live safely. Items are ordered; each is
idempotent.

## 1. Database role (required)

- [ ] Generate a role password: `openssl rand -hex 24` (store it with your secrets).
- [ ] Against the **production** Neon database, using the **unpooled** owner URL:
      `DATABASE_URL=<unpooled owner url> LYRIQA_API_DB_PASSWORD=<password> npm run db:grants`
- [ ] In Vercel env (Production): set `DATABASE_URL_API` to the production
      connection string with user `lyriqa_api_ro` and that password
      (pooled URL is fine for runtime).
- [ ] Re-run `npm run db:grants` after every migration that adds tables the
      API should read (new tables default to no access).

## 2. Turnstile (required before announcing the app)

- [ ] Cloudflare dashboard → Turnstile → Add widget
      (hostname: `lyriqa.tibeblabs.com`; invisible/managed mode).
- [ ] In Vercel env (Production): set `TURNSTILE_SECRET` to the widget's
      secret key. Without it, production submissions fail loudly by design.
- [ ] Give the **site key** to the app client (and website form when it
      adopts the widget); the client sends the resulting token as
      `turnstileToken` on `POST /api/v1/submissions`.
- [ ] Dev/CI need no keys: with `TURNSTILE_SECRET` unset, the literal token
      `test-token` passes.

## 3. Platform guardrails (recommended)

- [ ] Vercel → Firewall: coarse rate rule on `/api/*` (outer backstop above
      the app's own limiter).
- [ ] Vercel → Spend management: set a spend alert/limit.
- [ ] Neon → autoscaling ceiling on the production branch.

## 4. Deferred by choice

- Upstash Redis rate limiting (the in-memory limiter resets per serverless
  instance; swap in `@upstash/ratelimit` behind `src/lib/api/ratelimit.ts`
  when traffic warrants).
