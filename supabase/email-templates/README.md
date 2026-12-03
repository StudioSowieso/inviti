# E-mailsjablonen voor Supabase Auth

Plak deze in het Supabase-dashboard: **Authentication → Emails → Templates**.

| Sjabloon in Supabase | Bestand | Onderwerp |
| --- | --- | --- |
| Magic link | `magic-link.html` | Je inlogcode voor Proost Mee |
| Confirm signup | `confirm-signup.html` | Welkom bij Proost Mee: bevestig je e-mailadres |

De app laat gasten de 6-cijferige code (`{{ .Token }}`) invullen of op de link (`{{ .ConfirmationURL }}`) klikken.
Zakelijke mail opent de link vaak vooraf en verbruikt hem; de code werkt dan nog.

Controleer ook **Authentication → URL Configuration → Redirect URLs**. Daar moeten staan:

- `https://proostmee.nl/**`
- `https://www.proostmee.nl/**`
- `https://prv.proostmee.nl/**`
- `https://preview.proostmee.nl/**`

Zonder die regels stuurt Supabase na de link door naar de startpagina en wordt niemand ingelogd.
