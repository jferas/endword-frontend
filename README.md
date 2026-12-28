This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Profile setup

Set `NEXT_PUBLIC_API_URL` to the EndWord backend URL, and include the frontend
origin in the backend's `CORS_ORIGINS`. The browser stores an EndWord player ID
locally; a named player can set a password to restore the profile on another
device. Use Set Password or Change Password on the profile page to manage it.
Player names cannot currently be changed after they are chosen.
Players can also set a profile picture using an external HTTP or HTTPS image URL.

To enable picture uploads, connect a separate **public Vercel Blob store** and
set `BLOB_READ_WRITE_TOKEN` on the frontend server (including `.env.local` for
local development). Never expose this token as a `NEXT_PUBLIC_` variable.
Uploads are resized in the browser and are publicly accessible. DiceBear
avatars work without a Blob store.

EndWord's existing player API does not authenticate profile updates. The upload
token endpoint likewise does not authenticate callers, so a public deployment
can be abused to create Blob storage costs. Add authenticated sessions and
durable rate limiting before enabling uploads in production. Replaced or
removed pictures remain in Blob storage and must be cleaned up separately.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
