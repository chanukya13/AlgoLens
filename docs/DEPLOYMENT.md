# Run and deploy UntilBase

The [hosted app](https://untilbase.vercel.app/) uses Firebase Authentication. A fresh checkout requires a Firebase project of your own to open the workspace. You can run the automated tests or [read the walkthrough](UntilBase-Walkthrough.pdf) without signing in.

## Set up sign-in

1. Register a web app in your Firebase project and enable **Authentication → Sign-in method → Email/Password**.
2. Under **Authentication → Settings → Password policy**, select **Require**. Set the length to 12–128 characters and require uppercase, lowercase, numeric and non-alphanumeric characters. Enable email enumeration protection.
3. In **Authorized domains**, include the hosts used for your app and return links. Include `localhost` for local development. Password recovery uses the default Firebase email handler.
4. Copy [the example configuration](../.env.example) to `.env.local` in the project root. Use values from your Firebase web app settings.

| Environment variable | Firebase web setting |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | `apiKey` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `projectId` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `appId` |

These four values will be visible in the client bundle. Keep private keys, service accounts, passwords and access tokens out of all public variables. The repository ignores local environment files.

## Develop and build

Install Node.js 22.13 or newer and npm. From the project root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Restart the server after changing the configuration.

For a production build, stop the development server and run

```sh
npm run build
npm start
```

## Static hosting

Select Node.js 22.13 or newer and add all four public environment variables before building. Run `npm ci` and `npm run build`. Publish the complete `out/` directory on a host that supports directory indexes. On Vercel use the Next.js project import and static export configuration. Rebuild after any environment change.

Keep the generated Monaco editor and WebAssembly runtimes in the deployed output. Production builds generate these assets from locked npm packages. Serve WebAssembly with the appropriate MIME type. Check a first run in all four languages on the actual host.

## Changing the site address

Keep the same Firebase project so existing accounts can sign in. Test the new address with an existing account before sharing it. Check the local drafts and progress on both addresses. The browser keeps this data separately for each origin. Students who need their earlier work should keep access to the original address and copy any code they want to take with them.

## Smoke test

Open a lesson URL in a private window. Create an account using a Gmail address you control and a separate UntilBase password. Confirm the original lesson opens immediately. Test playback, a practice run, a refresh, sign-out and sign-in. Request a password reset separately. Never share test credentials in a public demo.

Registration checks the address format without verifying inbox ownership. The sign-in gate controls the interface. Static educational assets and practice test cases are publicly distributed. Any future private service should enforce its own authorization. Browser progress and drafts are local to the account and browser. Keep confidential student information and official grades elsewhere.

## References

- [Firebase password authentication](https://firebase.google.com/docs/auth/web/password-auth)
- [Managing Firebase users](https://firebase.google.com/docs/auth/web/manage-users)
- [Firebase web API keys](https://firebase.google.com/docs/projects/api-keys)
- [Next.js static export](https://nextjs.org/docs/app/guides/static-exports)
- [Vercel environment variables](https://vercel.com/docs/environment-variables/framework-environment-variables)
