# Security

Report suspected vulnerabilities to **texthumanapp@gmail.com**. Include the affected page, a minimal reproduction and the expected result. Do not include passwords, payment card details, access tokens or other people's personal data. Please do not publish exploit details before a fix is available.

## Trust boundaries

- Anything that comes from the browser is untrusted: identifiers, mode switches, payment return URLs and AI prompts.
- The server verifies the signed-in user before doing anything on their behalf.
- Database row-level security limits each account to its own data.
- Administrative operations require an administrator role and two-step verification.
- Orders are fulfilled only after the payment is confirmed directly with the payment provider.
- Secrets live in the server's encrypted configuration, never in this repository.
