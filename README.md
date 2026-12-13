# Repro: sending an invitation again never runs `beforeCreateInvitation`

The app's `beforeCreateInvitation` hook refuses every invitation. A new invitation is refused. The same call with `resend: true` for a pending one answers 200, extends `expiresAt` and sends the email.

| | |
| --- | --- |
| Upstream | https://github.com/better-auth/better-auth/issues/13369 |
| `better-auth` | 1.7.30 |
| Database | in-memory SQLite |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

## Expected

The resend is refused with the hook's 403. `expiresAt` stays and no email goes out.

## Actual

```
invite, allowed -> 200, emails sent: 1
invite, refused by the hook -> 403, emails sent: 1
resend, refused by the hook -> 200, emails sent: 2
expiresAt extended: true
BUG: the resend never ran beforeCreateInvitation.
```

## Control

The second line of the output: without `resend: true` the same hook refuses the call.
