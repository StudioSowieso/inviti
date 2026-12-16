# E-mailsjablonen voor Supabase Auth

Plak deze in het Supabase-dashboard: **Authentication → Emails → Templates**.

| Sjabloon in Supabase | Bestand | Onderwerp |
| --- | --- | --- |
| Magic link | `magic-link.html` | Je inlogcode voor Proost Mee |
| Confirm signup | `confirm-signup.html` | Welkom bij Proost Mee: bevestig je e-mailadres |

De mails bevatten alleen de 6-cijferige code (`{{ .Token }}`), bewust **geen link of knop**.
Zakelijke mail opent links vaak vooraf (linkscanner) en verbruikt daarmee de token. Code en link in één mail
delen dezelfde token, dus dan is ook de code ongeldig ("verlopen"). Zonder link blijft de code geldig.

Controleer ook **Authentication → URL Configuration → Redirect URLs**. Daar moeten staan:

- `https://proostmee.nl/**`
- `https://www.proostmee.nl/**`
- `https://prv.proostmee.nl/**`
- `https://preview.proostmee.nl/**`

Zonder die regels stuurt Supabase na de link door naar de startpagina en wordt niemand ingelogd.
