# Tidepool

Tidepool tails up to 5 log sources at once (files, Docker containers, or `journald` units) and interleaves their lines by timestamp. Each source gets its own colour.

## Install

Tidepool needs Node.js 18 or later.

```bash
npm install -g tidepool@2.3
```

Windows is not supported. Some users report that it works under WSL2.

## Usage

Tail two files, starting 15 minutes back, and show only lines that match a regular expression:

```bash
tidepool app.log worker.log --since 15m --grep "ERROR|WARN"
```

- `--grep` takes a regular expression.
- `--since` takes a duration such as `15m` or `2h`.

## Configuration

Settings live in `~/.tidepool.toml`. Command-line flags override the file.

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Stopped normally with Ctrl-C |
| `2` | A source could not be opened |
| `3` | The `--grep` pattern is not a valid regular expression |

## Contributing

Read `CONTRIBUTING.md` before opening a pull request. Every pull request must pass `npm test`.

## License

MIT
