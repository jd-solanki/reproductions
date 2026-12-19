# Repro: on Cloudflare, one failing scheduled task cuts off the other tasks on the same cron

A Nitro app (`cloudflare_module` preset) schedules two tasks on one cron. Task `a` throws at
once; task `b` waits 500 ms and then logs `[task-b] done`. When the cron fires, task `b` starts
but never finishes.

| | |
| --- | --- |
| Upstream | https://github.com/nitrojs/nitro/issues/5313 |
| `nitro` | 3.0.261211-rc |
| `wrangler` | 4.176.0 |
| `node` / `pnpm` | v24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

[`repro.mjs`](./repro.mjs) runs `nitro build`, starts `wrangler dev --test-scheduled` on the
built Worker, calls `/cdn-cgi/handler/scheduled?cron=0+0+*+*+*` once, waits 3 s, and exits 1
when task `b` started but did not log `[task-b] done`. No Cloudflare account is needed.

## Expected

The tasks on one cron are independent. Task `a` fails and its error is logged. Task `b` still
runs to the end and logs `[task-b] done`.

## Actual

```
A_THROWS=true  scheduled handler -> 500 exception
[task-b] start
✘ [ERROR] Uncaught Error: task a failed Error
✘ [ERROR] Uncaught Error: task a failed

FAIL: task b started but never finished. Task a's error cut it off.
 ELIFECYCLE  Command failed with exit code 1.
```

The Cloudflare `scheduled` handler passes `runCronTasks(controller.cron, …)` to one
`context.waitUntil`. `runCronTasks` returns
`Promise.all(getCronTasks(cron).map((name) => runTask(name, ctx)))`. Task `a` rejects, so
`Promise.all` rejects, the `waitUntil` promise settles, and the runtime ends the invocation
while task `b` is still awaiting.

## Control

Make task `a` succeed, and task `b` finishes:

```bash
A_THROWS=false pnpm repro
```

```
A_THROWS=false  scheduled handler -> 200 ok
[task-a] done
[task-b] start
[task-b] done

PASS: task b finished.
```

Also green: keep `a` throwing, and change `Promise.all` to `Promise.allSettled` in
`runCronTasks` in the built `.output/server/_chunks/task.mjs`. Task `b` then logs
`[task-b] done`.
