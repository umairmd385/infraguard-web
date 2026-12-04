# InfraGuard Web Portal

Landing page, interactive architecture/config explorer, and dedicated Setup & Binary Downloads portal for **InfraGuard (M1-A)**.

## Development

```bash
npm install
npm run dev
```

## Production Build & Preview

```bash
npm run build
npm run preview
```

## Binary & Download Assets

Pre-populated in `public/downloads/`:
- `infraguard-m1a-linux-amd64` — compiled `linux/amd64` binary from `../Infraguard/bin/infraguard`
- `example.yaml` — sample configuration from `../Infraguard/configs/example.yaml`
- `SHA256SUMS.txt` — SHA-256 digests for verification
- `LICENSE` — Apache-2.0 licence
