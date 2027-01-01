# Admin authentication setup

## Environment

Copy `.env.example` to `.env.local` and set these server-only values:

- `MONGODB_URI`: the MongoDB Atlas connection string for the application database.
- `AUTH_SECRET`: a random secret with at least 32 bytes. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the initial admin credentials. The password must have at least 12 characters and no more than 72 UTF-8 bytes.
- `ADMIN_NAME` is optional.

Do not use `NEXT_PUBLIC_` for any of these values and do not commit `.env.local`.

## Create the initial admin

With the environment configured and MongoDB Atlas reachable, run:

```sh
npm run seed:admin
```

The script hashes the password through the User model's bcrypt save hook. It is safe to rerun: an existing admin is left unchanged, and a customer record is never promoted. No public registration route exists.

## Routes and controls

- Admin login: `/admin/login`
- Protected dashboard: `/admin/dashboard`
- Auth.js handler: `/api/auth/[...nextauth]`

Credentials are validated with Zod. Login failures are limited to five per normalized email in a 15-minute window using MongoDB-backed counters with a TTL index. Failure messages do not disclose whether an email exists. Password hashes are excluded from normal queries and removed from model serialization. The signed JWT session contains only the user ID, role, name, and email; production cookies are secure and sessions expire after eight hours.

The dashboard checks the signed session and then re-reads the account's role and active status from MongoDB on the server. This denies customer and deactivated accounts even when an older session cookie remains.

## Verification limits

The application build and TypeScript seed compilation can run without a database. Login, MongoDB connectivity, seeding, customer denial, session refresh, and logout need a configured `MONGODB_URI`, `AUTH_SECRET`, and admin credentials; do not treat these flows as verified until tested in that configured environment.
