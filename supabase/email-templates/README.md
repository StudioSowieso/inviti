# E-mailsjablonen voor Supabase Auth

Plak deze in het Supabase-dashboard: **Authentication → Emails → Templates**.

| Sjabloon in Supabase | Bestand | Onderwerp |
| --- | --- | --- |
| Magic link | `magic-link.html` | Je inlogcode voor Proost Mee |
| Confirm signup | `confirm-signup.html` | Welkom bij Proost Mee: bevestig je e-mailadres |

De app laat gasten de 6-cijferige code (`{{ .Token }}`) invullen of op de knop klikken.
Code en link in dezelfde mail delen één token: wordt die één keer gebruikt, dan werkt de ander niet meer.
Zakelijke mail opent links vaak vooraf (linkscanner). Daarom wijst de knop niet naar Supabase
(`{{ .ConfirmationURL }}`, die de token bij het openen verbruikt) maar naar onze eigen pagina
`/auth/bevestigen`, waar pas na een klik op een knop wordt ingelogd. Zo blijft de code geldig.

Controleer ook **Authentication → URL Configuration → Redirect URLs**. Daar moeten staan:

- `https://proostmee.nl/**`
- `https://www.proostmee.nl/**`
- `https://prv.proostmee.nl/**`
- `https://preview.proostmee.nl/**`

Zonder die regels stuurt Supabase na de link door naar de startpagina en wordt niemand ingelogd.
