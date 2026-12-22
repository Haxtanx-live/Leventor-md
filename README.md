# LEVENTOR-MD Pairing Website

Premium Next.js frontend for the LEVENTOR-MD manager API.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

1. Create a GitHub repository and upload this project, or import this folder with Vercel CLI.
2. Import the repository in Vercel.
3. Framework preset: Next.js.
4. Deploy.

## Backend connection

The website asks for the manager's HTTPS URL in the page. For a local Termux manager, expose it only through a secured HTTPS tunnel. Do not use `http://127.0.0.1:8787` from the public website.

The manager must allow the deployed website origin through its CORS `WEB_ORIGIN` setting. Configure the exact Vercel domain after deployment.

## Expected manager API contract

- `POST /api/register` -> `{ "accountId": "...", "accessToken": "..." }`
- `GET /api/status` with `Authorization: Bearer <token>`
- `POST /api/pair` with `{ "phone": "91..." }`
- `POST /api/start` with bearer token
- `POST /api/stop` with bearer token

If your manager uses different response/property names, adjust `app/page.tsx` to match it.

## Security notes

- The access token is stored in `sessionStorage` for the current browser tab only.
- Never share account tokens, pairing codes, QR codes, or WhatsApp session files.
- Use only your own WhatsApp account.
- Keep the manager private until CORS, rate limiting, authentication, and tunnel access are reviewed.
- The Termux phone and manager process must remain online for bots to run.
