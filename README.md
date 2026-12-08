# dsh-luotopia

Native Cordis/DSH read-only plugin calling the installed local CLI directly.
No Python or MCP subprocess is required. Published as a GitHub preview package;
npm publication is not required.

The catalog exposes clinic hours, campus unread count and dining search only.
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

Before public publication: verify actual DSH install/load/unload and cancellation,
declare tested `engines.dsh`,
choose a license, and publish a CLI binary supporting the protocol. Do not copy
private CLI implementation or credentials into a public plugin repository.

Development tests against a compiled CLI:

```sh
LUOTOPIA_TEST_CLI=/absolute/path/to/cli npm test
```

An independent public `ClosedWHU/dsh-luotopia` repository can distribute this
reviewed directory later. This candidate does not claim community directory
listing, npm availability, or tested DSH compatibility.
