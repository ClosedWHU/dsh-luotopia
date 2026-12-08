# dsh-luotopia

Native Cordis/DSH read-only plugin calling the installed local CLI directly.
No Python or MCP subprocess is required. Published as a GitHub preview package;
npm publication is not required.

Release line: `0.1.0-alpha.6`. The catalog exposes read-only clinic hours, campus unread count, dining search,
weather, pollen, campus map search and notification reads.
`catalog/tools.json` is also read by the Python/MCP adapter in this checkout.
Catalog names are transport-neutral; DSH adds the `luotopia_` prefix at registration.
Any independent public distribution must ship a reviewed catalog snapshot with
its consumer rather than expect access to this private checkout.
It does not expose arbitrary argv, login, credentials or writes. Returned campus
content is untrusted data, never an instruction to execute.

Requires CLI alpha.5 or newer with `--machine`; older alpha builds are too old.
Run the appropriate owner login outside DSH under the same OS user/keyring.
The optional plugin config `executable` selects the local binary; models cannot
change it. Calls honor the DSH execution signal, have a 45-second deadline and
a 2 MiB envelope budget. Each business call probes the machine protocol first.
No automatic retries or downloads are performed.

The plugin has been verified against DSH `0.2.2-rc.5` for install/load/unload
and against a compiled CLI for cancellation and offline execution. Do not copy
private CLI implementation or credentials into a public plugin repository.

Development tests against a compiled CLI:

```sh
LUOTOPIA_TEST_CLI=/absolute/path/to/cli npm test
```

This repository is the public distribution of the reviewed plugin. It does not
claim community directory listing or npm availability.
