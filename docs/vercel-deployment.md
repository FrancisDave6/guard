# Deploying this Laravel app on Vercel

Vercel's static `dist` output setting is not suitable for this app. The
`Dockerfile.vercel` at the repository root builds the Laravel app and serves
`public/` through FrankenPHP. Vercel detects this file and routes requests to
the container.

## Before deploying

1. Commit and push `Dockerfile.vercel`, `Caddyfile`, and `.dockerignore` to the
   GitHub branch connected to Vercel. The failed deployment log was built from
   commit `0958e90`; it will not include these files until they are pushed.
2. In Vercel Project Settings → Build and Deployment, remove the static output
   directory override (`dist`) and set the Framework Preset to **Other** if
   Vercel does not automatically detect the container. Keep the project root
   at the Laravel repository root.
3. Add production environment variables in Vercel. At minimum set a unique
   `APP_KEY` (generate with `php artisan key:generate --show` locally),
   `APP_ENV=production`, `APP_DEBUG=false`, and `APP_URL` to the deployed URL.
4. Configure a remote, durable database and set its `DB_*` variables. Do not
   use the default SQLite database for production: container filesystems are
   ephemeral and do not persist across instances or deployments.
5. This image defaults sessions and cache to file and the queue to sync. Those
   files are also ephemeral; for production reliability, switch sessions and
   cache to a shared Redis/database service, and use external object storage
   (for example S3-compatible storage) if users upload files.
6. Run database migrations against the production database with a controlled
   release process before sending users to the deployment.

The container configuration fixes the `dist` build error by deploying Laravel
as an HTTP application instead of asking Vercel to serve Vite's asset directory
as the whole site. The Laravel/Vite assets are built into `public/build` during
the container image build.
