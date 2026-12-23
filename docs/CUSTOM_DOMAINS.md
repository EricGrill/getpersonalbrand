# Custom domains

1. In Settings a user adds a domain and gets two records: an `A` record to `CUSTOM_DOMAIN_IP`, and a
   `TXT` record at `_getpersonalbrand.<domain>` that proves ownership.
2. The app looks both up through public resolvers (`src/lib/domain-dns.ts`). Pending domains are rechecked
   automatically for 72 hours. After that another account may claim them.
3. On the server, `gpb-domain-sync.timer` calls `GET /api/cron/domains` every minute (with `CRON_SECRET`) and
   writes `/data/coolify/proxy/dynamic/gpb-custom-domains.yaml`. Traefik reloads it and gets a Let's Encrypt
   certificate by itself. The GET records `lastSyncAt` and probes `https://<domain>/release.json` for each
   verified domain. After a successful write the script POSTs the same URL so `lastRouteWriteAt` is recorded.
4. Connected domains are rechecked daily and dropped when they point elsewhere. A failed lookup changes nothing.
5. Settings shows one line per verified domain: `DNS ✓ · Route ✓ · HTTPS ✓ (checked 2 min ago)`. A domain is
   green only when DNS is verified, the sync heartbeat is newer than 10 minutes, and the HTTPS probe succeeded
   in the last 10 minutes. `/admin` lists verified domains that are not serving, plus the age of the last sync.

The TXT record matters: many other sites' domains already point at this server, so an `A` record proves nothing.
Customer routes have the lowest priority, so they can never take traffic from another site on the server.

Limits: 2 domains per site, 40 newly connected domains a day in total (Let's Encrypt limits are shared by the
whole server).

## Install or update on the server

Copy `deploy/domain-sync/gpb-domain-sync` to `/usr/local/sbin/`, the two units to `/etc/systemd/system/`, set
`CUSTOM_DOMAIN_IP` in `app.env`, redeploy, then `systemctl enable --now gpb-domain-sync.timer`. Recopy the
script after this HTTPS-status change so route writes are reported back to the app.

If the server's address changes, every customer must change their `A` record. Use a DigitalOcean reserved IP first.
