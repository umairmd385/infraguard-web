# InfraGuard website

The website for [InfraGuard](https://github.com/umairmd385/infraguard), an authorization-first infrastructure security assessment CLI. This repository holds the site only, not the Go tool.

## Pages

| Route | Purpose |
|---|---|
| `/` | What InfraGuard does and how to start |
| `/docs` | First run, targets, commands, configuration, exit codes |
| `/downloads` | Install from source |
| `/security` | What it enforces, what each target needs, limits |
| `/changelog` | What changed |

Old routes (`/features`, `/playground`, `/roadmap` and others) redirect. Facts shared between pages are in [`src/data/infraguard.ts`](src/data/infraguard.ts); check them against the InfraGuard repository before editing.

## Development

```bash
npm ci
npm run dev
npm run lint
npm run build
npm run test:e2e
```

## Security & Deployment

- Deployment configs in [`vercel.json`](vercel.json) and [`public/_headers`](public/_headers) define strict CSP (`script-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy`. Always verify live headers against the deployed origin after hosting changes.
