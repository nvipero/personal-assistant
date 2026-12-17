# Product context

> **TL;DR:** Päivän Assistentti is a personal morning-assistant PWA that sends a Finnish LLM summary of the user's day (calendar, email, tasks, weather, pollen) as a push notification.
> Today it has one user, the owner, who is also the admin; a few family members may join later, but there is no plan for that.

## Purpose
- Every morning, at a time the user chooses, the app generates an LLM summary of the user's day and delivers it as a web push notification (owner; material: README.md).
- The summary draws on Google Calendar, Gmail, Todoist tasks, the Finnish Meteorological Institute's weather data and a pollen bulletin (owner; material: docs/onboarding/architecture.md).
- The user teaches the assistant through a profile form and through feedback on summaries, which become memory the LLM uses (material: docs/onboarding/architecture.md).
- Further work has no single focus: it covers improving existing features (for example Google sign-in and connection), improving the look of the app, and new features (owner).

## Users
- Today the owner is the only user, the main user and the admin, and uses an iPhone (owner).
- More users, such as family and close friends (about five), are possible later, but there is no plan for them (owner; material: docs/onboarding/architecture.md).
- Users sign in with a Google account (material: src/routes/LoginPage.tsx).
- The admin is the user who is alerted when the LLM summary fails and the fallback summary is sent instead (material: docs/onboarding/architecture.md).

## Constraints
- Cloud and LLM costs stay under €10 per month (owner; material: docs/onboarding/architecture.md).
- The app is a PWA, not a native app, to avoid the Apple Developer Program fee (owner; material: docs/onboarding/architecture.md).
- On iOS, push notifications work only after the app has been added to the home screen (material: README.md).
- The whole app is in Finnish (owner; material: docs/onboarding/architecture.md).
- Dates are always handled in the user's time zone, default Europe/Helsinki (owner; material: docs/onboarding/instructions.md; material: supabase/migrations/20240101000001_init_schema.sql).
- A failure in one data source must not stop the summary; that source's section is left out (owner; material: docs/onboarding/architecture.md).
- If the LLM call fails, a deterministic template summary is still delivered (material: docs/onboarding/architecture.md).
- Prompts and the model choice live in the database, so they can change without a deploy (owner; material: docs/onboarding/architecture.md).
- Data sources are read with read-only access (owner; material: docs/onboarding/architecture.md).
- The LLM may read the content of the user's emails (owner).
- Email and calendar content is not stored permanently; only their IDs are kept with the summary (material: docs/onboarding/backlog.md).

## Non-goals
- Nothing is ruled out for good. The following are "not yet", and are outside the product for now (owner):
  - writing to data sources (Todoist tasks, Gmail drafts, calendar events) (owner; material: docs/onboarding/backlog.md);
  - follow-up chat questions about a summary (owner; material: docs/onboarding/backlog.md);
  - a native app (owner);
  - growing beyond the owner's close circle (owner).

## Practices and standards
- Technology choices are conservative: stable libraries and patterns, nothing experimental (material: docs/onboarding/architecture.md).
- Push notifications use the Web Push API with VAPID keys (material: README.md).

## Research, not confirmed
- Web Push messages are defined in RFC 8030 and VAPID application-server identification in RFC 8292 (unconfirmed: from model knowledge, not checked; rfc-editor.org could not be read from this environment).
- The W3C Push API's `userVisibleOnly` option means a subscription is used only for pushes that show the user something, such as a notification (unconfirmed: read only the editor's draft at https://w3c.github.io/push-api/, read 2026-12-17; the published version at w3.org could not be read).
- Gmail read scopes are restricted scopes under Google's API Services User Data Policy, and an unverified Google OAuth app in "Testing" status gets refresh tokens that expire after 7 days, which may explain repeated Google reconnects (unconfirmed: from model knowledge, not checked; developers.google.com could not be read from this environment).

## Open questions
- What exactly goes wrong with Google sign-in and connection today? (why it matters: it is a named improvement area, and the cause decides the fix)
- What visual improvements does the owner want? (why it matters: "improve the look" cannot be specified without a direction)
- Should new features be built to work for several users, or only for the owner? (why it matters: more users are possible but unplanned, and multi-user support has a cost)
