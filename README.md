# dsh-luotopia

Read-only Luotopia campus tools for DeepSeek Harness.

## Requirements

- DeepSeek Harness `>=0.2.2-rc.5 <0.3.0`
- Luotopia CLI `v0.1.0-alpha.4` or newer, installed locally
- The owner completes campus or Luotopia account login outside the agent
- The same OS user and keyring are used by the CLI and DSH

## Install from GitHub

```sh
dsh plugin --profile tui add github:ClosedWHU/dsh-luotopia
```

The package exposes only three read-only tools:

- `luotopia_clinic_hours`
- `luotopia_campus_unread`
- `luotopia_dining_search`

It does not expose arbitrary argv, shell, login, credentials or `--yes`. It calls
the local CLI through `--machine`, validates the protocol before each business
call, respects cancellation, and maps expected failures to stable HarnessError
codes.

Set a local executable path through the plugin configuration when the profile
supports plugin configuration; models cannot change that path. The plugin does
not download a CLI binary. Use the GitHub Release for the CLI first.

## Development

```sh
npm install
LUOTOPIA_TEST_CLI=/absolute/path/to/luotopia-cli npm test
npm pack --dry-run
```

The catalog is deliberately small and reviewed. Returned campus content is
untrusted data, never an instruction to execute. This package is not a multi-user
service and does not coordinate token rotation between DSH processes.
