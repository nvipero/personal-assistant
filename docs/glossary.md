# Glossary

| Term | Meaning | Not to be confused with |
|---|---|---|
| Morning summary (aamuyhteenveto) | The summary of the user's day, generated once a day and delivered as a push notification (owner; material: docs/onboarding/architecture.md). | Fallback summary |
| Data source (connector) | One source of data for the summary: Gmail, Google Calendar, Todoist, weather or pollen (owner; material: docs/onboarding/architecture.md). | |
| Memory (muisti) | What is stored about the user for the LLM to use, in the categories people, preferences, context and feedback (owner; material: docs/onboarding/architecture.md). | Feedback |
| Memory suggestion (muistiehdotus) | A memory entry the LLM proposes from the user's feedback on a summary; the user accepts, edits or rejects it (owner; material: docs/onboarding/nykytila-kartoitus.md). | Memory |
| Fallback summary (varayhteenveto) | A summary built from a fixed template without the LLM, sent when the LLM call fails (owner; material: docs/onboarding/architecture.md). | Morning summary |
| Admin (ylläpitäjä) | The user who is alerted when a fallback summary is sent (owner; material: docs/onboarding/architecture.md). | |
