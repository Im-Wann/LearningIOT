# Community projects

Connect a Neon database to LearningIOT through the Vercel Marketplace. Set `DATABASE_URL` for each environment where the community gallery should run.

Apply the schema before deploying to a new database: `node --env-file=.env.local scripts/migrate-community.mjs`. Run `node --env-file=.env.local --test tests/community.test.mjs` to check publishing and pagination without leaving test records behind.

The gallery fetches 12 summaries at a time and loads the full circuit only when a visitor opens it. The public API creates snapshots but never edits or deletes them. A username is a display name, not an account. Private drafts stay in the browser.

Publishing is limited to five snapshots per IP per UTC day and 40 for the whole gallery. IPs are not stored; the quota uses a daily keyed hash. The gallery can be unavailable independently without blocking lessons or the simulator.
