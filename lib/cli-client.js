import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';

export const catalog = JSON.parse(readFileSync(new URL('../catalog/tools.json', import.meta.url), 'utf8'));

export class CliError extends Error {
  constructor(code, message) { super(message); this.name = 'LuotopiaCliError'; this.code = code; }
}

export async function callCli(executable, name, args, { signal, timeout = 45000 } = {}) {
  const tool = catalog.find(tool => tool.name === name);
  if (!tool) throw new CliError('tool_not_allowed', 'Tool is not in the read-only catalog.');
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new CliError('invalid_arguments', 'Arguments must be an object.');
  if (Object.keys(args).some(key => !Object.hasOwn(tool.parameters.properties, key))) throw new CliError('invalid_arguments', 'Unknown argument.');
  const argv = [...tool.argv];
  if (Object.hasOwn(tool.parameters.properties, 'query')) {
    if (typeof args.query !== 'string' || !args.query.trim()) throw new CliError('invalid_arguments', 'query must be a non-empty string.');
    const limit = args.limit ?? 20;
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new CliError('invalid_arguments', 'limit must be an integer from 1 to 50.');
    argv.push(`--query=${args.query}`, `--limit=${limit}`);
  } else if (Object.hasOwn(tool.parameters.properties, 'keyword')) {
    if (typeof args.keyword !== 'string' || !args.keyword.trim()) throw new CliError('invalid_arguments', 'keyword must be a non-empty string.');
    const limit = args.limit ?? 10;
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new CliError('invalid_arguments', 'limit must be an integer from 1 to 50.');
    argv.push(`--keyword=${args.keyword}`, `--limit=${limit}`);
  } else if (Object.hasOwn(tool.parameters.properties, 'lat')) {
    const { lat, lon } = args;
    if (typeof lat !== 'number' || typeof lon !== 'number' || lat < -90 || lat > 90 || lon < -180 || lon > 180) throw new CliError('invalid_arguments', 'coordinates are out of range.');
    argv.push(`--lat=${lat}`, `--lon=${lon}`);
    if (Object.hasOwn(args, 'name')) {
      if (typeof args.name !== 'string') throw new CliError('invalid_arguments', 'name must be a string.');
      argv.push(`--name=${args.name}`);
    }
  } else if (Object.hasOwn(tool.parameters.properties, 'limit')) {
    const limit = args.limit ?? 20;
    const offset = args.offset ?? 0;
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new CliError('invalid_arguments', 'limit must be an integer from 1 to 50.');
    if (!Number.isInteger(offset) || offset < 0) throw new CliError('invalid_arguments', 'offset must be a non-negative integer.');
    argv.push(`--limit=${limit}`, `--offset=${offset}`);
  }
  signal?.throwIfAborted();
  const protocol = await runCli(executable, ['protocol', '--json'], {signal, timeout});
  if (protocol?.schemaVersion !== 1 || protocol?.machine?.envelopeVersion !== 1 || protocol.machine.interactiveInput !== false) throw new CliError('incompatible_cli', 'CLI does not support the required non-interactive machine protocol.');
  return runCli(executable, argv, {signal, timeout});
}

function runCli(executable, argv, {signal, timeout}) {
  return new Promise((resolve, reject) => {
    execFile(executable, ['--machine', ...argv], { shell: false, windowsHide: true, encoding: 'utf8', timeout, maxBuffer: 2 * 1024 * 1024, signal }, (error, stdout) => {
      if (signal?.aborted) { reject(signal.reason); return; }
      if (error && typeof error.code !== 'number') { reject(new CliError('process_failed', 'CLI could not run, exceeded its deadline, or exceeded the output budget.')); return; }
      let envelope;
      try { envelope = JSON.parse(stdout); } catch { reject(new CliError('protocol_error', 'CLI did not return machine JSON; install a --machine capable build.')); return; }
      if (envelope?.schemaVersion !== 1) { reject(new CliError('protocol_error', 'Unsupported CLI schema version.')); return; }
      if (!error && envelope.ok === true && Object.hasOwn(envelope, 'data')) { resolve(envelope.data); return; }
      if (error && envelope.ok === false && envelope.error?.exitCode === error.code && typeof envelope.error.code === 'string' && typeof envelope.error.message === 'string') { reject(new CliError(envelope.error.code, envelope.error.message)); return; }
      reject(new CliError('protocol_error', 'CLI exit code and envelope disagree.'));
    });
  });
}
