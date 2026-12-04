# CHA-7010: Google sign-in through Clerk readiness

Review-only assessment, 2026-12-04. Baseline: canonical GitLab `main`
`23ea2cbd801606f8251543fc238c75786af2fdc2`. **Not ready to enable.** This change
adds evidence and identity-boundary tests; it does not install Clerk, register a
provider, change authentication, or migrate accounts. Existing sign-in, recovery,
production configuration and `/site/<username>` addresses remain as they are.

## Decision and missing prerequisites

Prefer an additive Clerk OIDC provider in the existing NextAuth application,
subject to the gates below. Google would authenticate through Clerk, then Clerk
would authenticate to GPB. Turning on the current standalone NextAuth Google
provider does not implement Eric's decision.

The readiness-report option is necessary because:

1. **Session revocation is missing from canonical main.** CHA-6954 is marked Done
   in Linear, with review evidence for GitHub PR #19, but this GitLab baseline has
   neither `passwordChangedAt` nor active-user checks in the JWT callback. A
   disabled owner retains an already-issued session. Do not copy the other
   writer's branch or add its migration here. Reconcile the fix into canonical
   GitLab through its owner, then verify it before adding another login path.
2. **Linking needs an explicit application boundary.** NextAuth v4 refuses
   unauthenticated email-based linking by default, but automatically links a new
   provider to a currently signed-in local user. GPB has no fresh-authentication,
   explicit-consent linking flow. Adding a provider alone is insufficient.
3. **The Clerk contract is not supplied.** No approved development instance,
   issuer/discovery URL, OAuth client configuration, or Google-only authentication
   evidence was provided. No secret store or deployed environment was inspected.
   This is an unverified setup dependency, not a claim that no Clerk account
   exists. Resource creation and production activation are outside this ticket.

## Writer and overlap check

Before editing, queried the project tickets, related comments, canonical branches
and all open GitLab MRs. Worf's CHA-5763 sign-in work is complete. No active
equivalent Clerk writer or MR was found. The only open MR was
[R2-D2's launch check !2](https://gitlab.lab.ericgrill.com/eric/getpersonalbrand/-/merge_requests/2),
branch `r2d2/CHA-5784-launch-check`, head `5cb00154`. It is not the session fix.

Read-only coordination with the recorded work:

| Owner / ticket | Handoff boundary |
| --- | --- |
| Seven / CHA-6956 | Owns startup validation and host normalization. This report does not edit env, routing, cron or its branch. Later provider validation must use Seven's normalized app origin; test a real-shaped non-localhost host. |
| R2-D2 / CHA-5784 | Owns launch smoke and `docs/LAUNCH.md`. Preserve !2 and later add Clerk scenarios to its smoke flow after it merges. Do not describe its pipeline results as validation of this branch. |
| PatRat / CHA-6954 | Existing session-invalidation writer. Its GitHub completion does not establish presence on canonical GitLab. Verify disabled/deleted/reset sessions and all app entry points after reconciliation. |
| Worf / CHA-7010 | Owns this readiness report and synthetic identity-boundary evidence. No peer branches changed. |

## Narrow comparison

| Approach | Effect | Assessment |
| --- | --- | --- |
| Clerk as an OIDC provider in NextAuth | Retains credentials, reset/verification routes, GPB JWT sessions, local `User.id`, `Account` and `Site.userId`. Requires a Clerk OAuth application and explicit linking/session controls. | Preferred staged approach; protocol/configuration spike still required. |
| Clerk SDK alongside NextAuth, accepting two session types | Requires a shared server identity resolver, issuer/subject mapping, precedence when both cookies exist, coordinated logout and revocation everywhere. | More integration surface than the OIDC path. Do not quietly accept either cookie in individual routes. |
| Replace NextAuth with Clerk | Changes every protected page/API and recovery flow; requires reviewed identity migration, password/recovery strategy, session cutover and rollback mapping. | Separate migration project, outside this ticket. |

Clerk documents acting as an OIDC provider with an OAuth application, discovery
metadata and `openid` scope. NextAuth v4 supports custom OIDC providers. These
facts support the proposed approach; they do not prove this specific instance's
compatibility. Verify discovery, supported PKCE/token authentication methods,
claims and Google-only behavior using mocks first, then an authorized sandbox.
Sources: [Clerk OIDC](https://clerk.com/docs/guides/configure/auth-strategies/oauth/single-sign-on),
[NextAuth OAuth configuration](https://next-auth.js.org/configuration/providers/oauth).

## Identity and authorization contract for implementation

- Treat a verified `(issuer, subject)` as external identity, never an email or
  username. Use a stable provider namespace bound to one pinned issuer and
  `Account.providerAccountId = sub`, mapping to the existing local `User.id`.
  Never repoint the same provider namespace at another Clerk instance. A new
  issuer needs separately reviewed mappings. Do not reuse `provider = google`:
  Google's subject and Clerk's subject are different identities.
- Existing linked users keep `User.id`, `username`, `Site.id`, `Site.userId`,
  publication snapshots, domains and uploads. Provider name/email changes must
  not rename paths, change owners, update the local recovery email or mark a
  local account verified. Resolve ownership from the stored mapping on the server.
- Keep `allowDangerousEmailAccountLinking` false. A matching local email means
  recover/sign in to that local account, not automatic attachment or a second
  account. Refuse ambiguous case-insensitive duplicates without choosing a row.
  Return a neutral error; do not disclose whether a privileged account exists.
- Linking requires explicit intent, fresh authentication of the existing local
  account and independent authentication of the Clerk identity. Bind a short-lived,
  single-use linking challenge to the local user, issuer/subject and browser with
  CSRF protection. A background signed-in cookie alone is insufficient. Reject
  changed users, consumed challenges, disabled/deleted accounts, existing foreign
  links and concurrent races. Neither an OAuth callback nor a webhook may reassign
  an existing mapping. Reauthenticate before unlinking; retain a recovery method.
- New-user enrollment stays off in the first sandbox stage. Later enrollment
  requires a verified email, valid unique username and atomically created empty
  Site and Account. Serialize normalized-email claims across registration and
  callback paths: the current case-sensitive email constraint plus preflight
  lookup alone cannot protect concurrent differently-cased registrations. Any
  schema change needs separate review; no migration is included here.
- Verify OIDC signature, pinned issuer, client audience, expiry, nonce, state and
  PKCE before interpreting claims. Deny missing/unverified email for enrollment
  and linking. Reject foreign callback origins and unsafe post-login redirects.
  Use trusted config, never a request Host header, for callback construction.
- An OIDC session proves a Clerk identity, not necessarily that the last login
  used Google. Require a Google-only connection policy or a supported, verified
  authentication-method claim from the configured instance. An attached Google
  account is not evidence of the method used for this authentication. If this
  cannot be proved, the proposed Google-only flow fails its acceptance gate.
- Clerk's own social-account linking is separate from GPB linking. Clerk may link
  matching verified emails internally; that must never implicitly link GPB rows.
  Review the instance's linking policy and takeover/recovery cases before enabling
  it. See [Clerk account linking](https://clerk.com/docs/guides/configure/auth-strategies/social-connections/account-linking).
- Resolve local disabled/deleted/reset state on protected server requests for
  both old and new sessions. Establish and test a bounded revocation window.
  A Clerk-issued identity must not bypass a locally disabled user. Clerk logout,
  Clerk session revocation and GPB JWT logout are separate events: define whether
  GPB sessions are revalidated online or invalidated through authenticated events
  and test failure/latency behavior. Offline signature checks alone do not prove
  that an upstream session is still active.
- Retain `currentAdmin()`'s server-side database lookup, verified local email,
  active local account and explicit `ADMIN_EMAILS` allowlist. Do not use provider
  choice, profile/session `role`, arbitrary email claims or Clerk metadata to
  grant admin. Do not add an allowlist entry in this work. Eric's actual admin
  identity remains unspecified. Separately test password-reset revocation of an
  otherwise valid admin session when CHA-6954 reaches canonical main.

## Exact setup dependencies (names only, not configured)

The following is a proposed contract, **not currently supported environment
variables**. Do not set these on the running application as an activation step.

| Dependency | Required value or evidence before sandbox integration |
| --- | --- |
| Clerk development instance | Approved isolated instance; its issuer and discovery metadata; no production identities. |
| Google connection in Clerk | Enabled for the sandbox and constrained to the intended method. Development instances support shared Google credentials; production requires custom Google OAuth credentials configured in Clerk, not GPB's existing `GOOGLE_CLIENT_*`. |
| Clerk OAuth application | Confidential OIDC client with `openid profile email`, exact redirect allowlist and verified supported PKCE/token auth method. No resource was created. |
| Proposed `CLERK_OIDC_ISSUER` | Pinned issuer from that instance's trusted discovery metadata. |
| Proposed `CLERK_OIDC_DISCOVERY_URL` | Exact trusted discovery URL for that OAuth application; not a user-supplied URL. |
| Proposed `CLERK_OIDC_CLIENT_ID` / `CLERK_OIDC_CLIENT_SECRET` | OAuth client credentials, supplied through approved secret configuration later. These are not Clerk publishable/API keys. |
| Proposed `CLERK_GOOGLE_ENABLED` | Server-only switch, default false; disabled removes the entry point and refuses callbacks/new linking. Incomplete config fails closed for this provider without taking down legacy recovery. |
| Callback | Proposed provider id `clerk-google`; local callback `http://localhost:3000/api/auth/callback/clerk-google`. Later sandbox HTTPS origin must be approved and registered exactly. No wildcard callbacks or tenant/custom-domain callbacks. |
| Existing GPB settings | Retain `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, local DB and existing recovery configuration. Do not change production values. Preserve path URL mode. |
| Revocation integration | Choose and document a supported online/session-event contract. If it needs a Clerk API key or signed-webhook secret, review that additional dependency before implementation; neither is supplied or assumed here. |
| Local revocation prerequisite | CHA-6954-equivalent code present on canonical GitLab, reviewed, with schema rollout handled separately by its owner. |
| Admin | Separate owner-approved identity and verified local record; provider selection is not approval to populate `ADMIN_EMAILS`. |

Google setup source: [Clerk Google connection guide](https://clerk.com/docs/guides/configure/auth-strategies/social-connections/google).
Production instance setup, Google consent/credentials, DNS and activation are
later owner-authorized work. This report does not request or authorize spending,
production access changes, migration execution, real email, scheduled pruning,
Blob or custom-domain enablement.

## Evidence and remaining acceptance tests

Local checks on this branch:

- `npm test`: **556 passed, 11 skipped**. Database integration tests require
  `TEST_DATABASE_URL`; no database was provisioned or migration run locally.
- `npm run lint`: pass, with the existing unused `JWT` import warning.
- `npm run typecheck` and `NEXT_TELEMETRY_DISABLED=1 npm run build`: pass.
- Eight new tests in `src/lib/auth/identity-boundaries.test.ts` exercise the
  installed NextAuth v4 callback handler, actual GPB adapter/JWT/session callbacks,
  and `currentAdmin()` with synthetic users and mocked Prisma/session reads.
  They verify stable local ids/path usernames, no unauthenticated email linking,
  duplicate rejection, no subject reassignment, disabled-user sign-in refusal,
  rejection of forged session admin claims, and disabled/unverified admin denial.
  The test-only provider identifier is not registered in the application.
- Existing auth-flow tests cover mocked registration, reset token expiry/reuse,
  old/new passwords, email verification and rate limits; site-route tests verify
  writes use the session owner and reject caller-selected site IDs.
- A separate temporary negative probe called the real JWT callback with an
  existing token `{ id: "synthetic-owner", username: "unchanged-path" }`, no new
  `user`, and a mocked disabled database user. `expect(token.id).toBeFalsy()`
  **failed**, returning `synthetic-owner`. The callback never re-read that row.
  This is the reproduced readiness failure, not a passing safety test. The probe
  is not retained as a test that would normalize the unsafe behavior.
- Static inspection additionally confirms reset only changes `passwordHash`,
  `/api/sites/save` authorizes by session id, and the app layout checks only for a
  session object. These require reconciliation with CHA-6954.

These tests do **not** validate Clerk protocol callbacks, browser redirects,
cryptographic verification or database concurrency. Before activation, add mock
OIDC tests for wrong issuer/audience/signature, expired tokens, missing verified
email, replay/state/nonce/PKCE errors, and non-Google authentication; then test
the explicit linking challenge, normalized-email races, disabled/deleted/reset
sessions, provider revocation and local/upstream logout. Exercise authenticated
admin APIs and ownership through the complete callback, not just isolated mocks.
Keep real email/provider calls out of ordinary tests.

## Staged transition and rollback

1. **Review now:** keep this as a draft readiness MR. No runtime change and no
   activation. Resolve ownership/prerequisites above; do not merge unrelated
   branches into it. GitLab `main` deploys automatically, so merging even a
   documentation change is outside this run's review-only authority.
2. **Offline integration:** implement the disabled-by-default OIDC and explicit
   linking flow in a separate focused review after canonical revocation is ready.
   Use mock endpoints and synthetic local accounts; preserve all existing routes.
3. **Authorized sandbox:** validate discovery and Google-only authentication,
   initially with pre-existing synthetic users and explicit linking. Exercise
   recovery, onboarding, `/site/<username>`, cross-owner denial, admin denial and
   session revocation on localhost and a real-shaped sandbox hostname. Coordinate
   the host assertions with Seven and smoke coverage with R2-D2's merged work.
4. **Separate activation review:** only after the acceptance matrix passes may
   Eric authorize real provider resources/settings and production transition.
   New-user enrollment, migration, admin configuration and retiring legacy
   sign-in are separate decisions, not consequences of enabling Google.
5. **Rollback rehearsal:** turn off the proposed provider switch to reject new
   Clerk callbacks/linking and hide the entry point. This alone does not revoke
   issued GPB JWTs: the implementation must record authentication source/epoch and
   invalidate Clerk-derived sessions when required, without invalidating legacy
   credentials sessions. Preserve mapping rows, user/site IDs and content; never
   delete accounts to roll back. Linked users retain old login/recovery. Before
   allowing Clerk-only enrollment, prove a recovery path that remains usable
   with Clerk disabled (including a mocked local password-reset flow). If needed,
   an owner-authorized deployment rollback restores the prior application; no
   destructive schema reversal or production rollback is performed here.
