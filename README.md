# Päivän Assistentti — Personal Assistant PWA

Henkilökohtainen aamuassistentti puhelimeen. Lähettää joka aamu push-notifikaationa LLM:n generoiman yhteenvedon päivästä: kalenteri, sähköposti, tehtävät, sää ja siitepölytilanne. Asennetaan PWA:na suoraan selaimesta kotinäytölle.

Jokainen tietolähde on oma connectorinsa yhteisen rajapinnan takana, ja yksittäisen lähteen virhe ei kaada yhteenvedon generointia — se vain jättää sen osion pois. Promptit ja mallivalinta ovat tietokannassa, eivät koodissa, joten niitä voi vaihtaa ilman deployta. Arkkitehtuuri ja sen perustelut: [`docs/onboarding/architecture.md`](docs/onboarding/architecture.md). Tietoisesti ulos-scopatut asiat: [`docs/onboarding/backlog.md`](docs/onboarding/backlog.md).

> **In English** — A personal morning-assistant PWA. Every morning it generates
> an LLM summary of the day from Google Calendar, Gmail, Todoist, the Finnish
> Meteorological Institute's weather data and a pollen bulletin, then delivers it
> as a web push notification. Built on Supabase (Postgres, Edge Functions,
> pg_cron) with a React PWA frontend, running on a self-imposed €10/month
> budget. Documentation is in Finnish; the code and commit history are in
> English.

## Tekninen pino

- **Frontend**: Vite + React 18 + TypeScript (strict) + Tailwind CSS v3 + shadcn/ui + React Router v6 + Zustand + TanStack Query v5
- **Backend**: Supabase (Postgres + Auth + Edge Functions / Deno) + pg_cron + pgcrypto
- **LLM**: Anthropic Claude — oletus Haiku 4.5 (`claude-haiku-4-5`), vaihdettavissa per-käyttäjä asetuksista (Sonnet 4.6 / Sonnet 5) ilman deployta, kts. `docs/onboarding/architecture.md §13`
- **Push**: Web Push API + VAPID
- **Hosting**: Cloudflare Worker (frontend), Supabase (tietokanta ja Edge Functions)


Projekti on agenttitehtaan ([agentic-sdlc](https://github.com/nvipero/agentic-sdlc)) projekti: muutokset tehdään GitHub-issueista pull requesteina, ja `CLAUDE.md` on tehtaan ohjeet agenteille. Projektin aiemmat ohjeet ja dokumentit ovat jäädytettyinä taustamateriaalina kansiossa [`docs/onboarding/`](docs/onboarding/).

## Paikallinen kehitys

### 1. Kloonaa ja asenna

```bash
git clone <repo-url>
cd personal-assistant
npm ci
```

### 2. Ympäristömuuttujat

```bash
cp .env.example .env.local
# Muokkaa .env.local — täytä Supabase URL, publishable key, VAPID public key, Google Client ID
```

### 3. Supabase paikallisesti (valinnainen)

```bash
# Supabase CLI:n versio on kiinnitetty tiedostossa .devcontainer/Dockerfile
npx -y "supabase@$(sed -nE 's/^ARG SUPABASE_VERSION=//p' .devcontainer/Dockerfile)" start
```

### 4. Käynnistä dev-palvelin

```bash
npm run dev
```

Sovellus aukeaa osoitteessa http://localhost:5173

### 5. Testit

```bash
npx tsc -b --noEmit     # tyyppitarkistus
npx vitest run          # yksikkötestit (tests/unit/)
cd tests/acceptance && npm ci && npx playwright test   # hyväksymistestit, vaatii käynnissä olevan paikallisen Supabasen
```

## Deploy

Deployt tekee tehtaan pipeline, ei kukaan käsin:

- **Pull request:** `preview-deploy` vie PR:n migraatiot ja funktiot staging-Supabaseen ja frontendin Cloudflare Workerin previewiin.
- **Merge `main`iin:** `production-deploy` vie migraatiot, Edge Functionit ja frontendin tuotantoon.

Käsin asetetaan vain se, mitä pipeline ei aseta (tehtaan `docs/setup.md`, "Supabase projects"):

- **Edge Functionien secretit** sekä tuotantoon että stagingiin (stagingiin testiarvot): `ANTHROPIC_API_KEY`, `ENCRYPTION_KEY` (64 hex-merkkiä, `openssl rand -hex 32`), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TODOIST_CLIENT_ID`, `TODOIST_CLIENT_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`. VAPID-avainpari: `npx web-push generate-vapid-keys`.
- **Vault-arvot** aamun cron-ajolle, Supabasen SQL Editorissa: `select vault.create_secret('https://<ref>.supabase.co', 'app_edge_url');` ja `select vault.create_secret('<service role key>', 'app_service_role_key');`. Ilman niitä cron vain varoittaa eikä generoi mitään; stagingiin niitä ei aseteta.
- **Auth-asetukset** Supabasen dashboardissa: Google-provider ja redirect URLit.
- **Google Console:** tuotannon origin ja redirect URI `https://<origin>/connect-google/callback`.

## TypeScript-tyypit Supabasesta

Generoi tyypit linkitetystä projektista:

```bash
npx -y "supabase@$(sed -nE 's/^ARG SUPABASE_VERSION=//p' .devcontainer/Dockerfile)" gen types typescript --linked > src/types/database.ts
```

## Vianetsintä

### "Google-tiliä ei yhdistetty" vaikka yhdistin

Tarkista Edge Functionin lokit Supabase Dashboardista. Todennäköisin syy: `GOOGLE_CLIENT_SECRET` tai `ENCRYPTION_KEY` ei asetettu oikein.

### Push-notifikaatiot eivät tule iPhonelle

iOS vaatii että sovellus on lisätty aloitusnäyttöön (Jaa → "Lisää aloitusnäyttöön"). Safari-selain ei tue push-notifikaatioita.

### "Aktiivista system-promptia ei löydy"

Varmista että migraatio 004 (seed_prompts.sql) on ajettu ja `prompt_versions`-taulussa on rivi `name='daily_summary_system'` `is_active=true`.

### pg_cron ei triggeröi

Varmista että Vaultissa on `app_edge_url` ja `app_service_role_key` (kohta Deploy yllä). Tarkista cron-ajastukset: `select * from cron.job;`
