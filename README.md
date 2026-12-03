# Repro: a Live API socket opened with an ephemeral token is closed at 600 s with `1011` and no `goAway`

The script mints an ephemeral token, opens one Live API session with it and asks a short question every 60 s. 600 s after the socket opens, the server closes it with `1011 "The service is currently unavailable."`, and no `goAway` comes first. The same session opened with an API key is not closed.

| | |
| --- | --- |
| Upstream | https://github.com/googleapis/js-genai/issues/2250 |
| `@google/genai` | 3.7.0 |
| `node` / `pnpm` | 24.20.0 / 9.15.4 |
| API version | `v1beta` |
| Models | `gemini-4-live`, `gemini-3.8-live` |

## Run it

A run takes about 10 to 12 minutes.

```bash
pnpm install
GEMINI_API_KEY=<your key> pnpm repro
```

It exits 1 (red) when a socket closes with no `goAway` before it, and 0 (green) when none did by 720 s.

Flags: `--model=<id>` (default `gemini-4-live`), `--auth=token|key`, `--until=<s>`, `--resume-at=<s>` (reconnect with the resumption handle at that time).

## Expected

The [session management page](https://aistudio.google.com/docs/live-api/session-management) says:

> The lifetime of a connection is limited as well, to around 10 minutes. [...] You'll also receive a GoAway message before the connection ends, allowing you to take further actions.

> The server sends a GoAway message that signals that the current connection will soon be terminated. This message includes the timeLeft [...] before the connection will be terminated as ABORTED.

So a `goAway` with `timeLeft` should come before the close, and the close should be `ABORTED`.

## Actual

No `goAway`, and the close is `1011`, 600 s after the socket opens:

```text
[0.4s] token minted
[0.6s] #1 open
[8.3s] #1 turnComplete
...
[547.5s] #1 turnComplete
[601.3s] #1 close code=1011 reason="The service is currently unavailable." goAway=false
[601.3s] RED: a socket closed with no goAway first
```

The same on `gemini-3.8-live` (`--model=gemini-3.8-live`):

```text
[547.0s] #1 turnComplete
[601.3s] #1 close code=1011 reason="The service is currently unavailable." goAway=false
[601.3s] RED: a socket closed with no goAway first
```

A socket resumed with the handle gets its own 600 s and is closed the same way (`--resume-at=540`):

```text
[542.2s] resuming with handle: yes
[542.3s] #1 close code=1000 reason="" goAway=false (closed by client)
[542.4s] #2 open
[1142.5s] #2 close code=1011 reason="The service is currently unavailable." goAway=false
```

All runs, 2026-12-03:

| Model | Auth | Socket lifetime | `goAway` | Close |
| --- | --- | --- | --- | --- |
| `gemini-4-live` | token | 600.7 s | no | `1011` |
| `gemini-4-live` | token | 600.1 s | no | `1011` |
| `gemini-4-live` | token | 600.6 s | no | `1011` |
| `gemini-4-live` | token, resumed at 542 s | 2nd socket 600.1 s | no | `1011` |
| `gemini-4-live` | token, resumed at 542 s on a newly minted token | 2nd socket 600.7 s | no | `1011` |
| `gemini-3.8-live` | token | 600.7 s | no | `1011` |
| `gemini-4-live` | API key | still open at 720 s | no | none |

## Control

`GEMINI_API_KEY=<your key> pnpm control` (`--auth=key`) connects with the API key instead of a token. The socket is still open at 720 s and the script exits 0:

```text
[607.7s] #1 turnComplete
[667.9s] #1 turnComplete
[720.5s] GREEN: no socket closed without a goAway
```
