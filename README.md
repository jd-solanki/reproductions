# Repro: evlog's Nitro v3 error handler drops the headers of a thrown error

A Nitro v3 route throws an `HTTPError` with status 429 and a `Retry-After: 60` header. With the evlog module on, the response is the 429 without `Retry-After`.

| | |
| --- | --- |
| Upstream | https://github.com/evloghq/evlog/issues/1485 |
| `evlog` | 2.42.0 |
| `nitro` | 3.0.26123000 |
| `node` / `pnpm` | 24.15.0 / 9.15.4 |

## Run it

```bash
pnpm install
pnpm repro
```

The test builds the app and calls the built `fetch` handler. It starts no server.

## Expected

The response has status 429 and `Retry-After: 60`.

## Actual

```
✖ evlog's error handler keeps Retry-After
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected

    {
  +   retryAfter: null,
  -   retryAfter: '60',
      status: 429
    }
```

## Control

`evlog({ errorHandler: false })` is green. Nitro's own error handler then answers, and keeps the header. The same command runs it:

```
✔ control: Nitro's own error handler keeps Retry-After
```
