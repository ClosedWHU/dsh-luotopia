import { callCli, catalog, CliError } from './cli-client.js';
import { HarnessError } from '@deepseek-ai/dsh-llm';

export const name = 'dsh-luotopia';
export const inject = ['tools'];

// DSH output schemas accept a documented subset of JSON Schema. Constraints
// omitted here remain in the canonical MCP catalog and CLI/adapter validation.
function dshOutputSchema(value) {
  if (Array.isArray(value)) return value.map(dshOutputSchema);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).filter(([key]) => !['minimum', 'maximum', 'minLength', 'maxLength'].includes(key)).map(([key, child]) => [key, dshOutputSchema(child)]));
  return value;
}

export function apply(ctx, config = {}) {
  const executable = config.executable ?? 'luotopia-cli';
  if (typeof executable !== 'string' || !executable) throw new Error('executable must be a local CLI path');
  for (const tool of catalog) {
    ctx.tools.register({
      name: `luotopia_${tool.name}`,
      description: tool.description,
      parameters: tool.parameters,
      output: {
        schema: dshOutputSchema(tool.outputSchema),
        render: (_args, data) => [{ type: 'text', text: JSON.stringify(data) }],
      },
      isConcurrencySafe: () => false,
      async execute(args, exec) {
        try { return await callCli(executable, tool.name, args, { signal: exec.signal }); }
        catch (error) {
          if (exec.signal.aborted) throw exec.signal.reason;
          if (error instanceof CliError) throw new HarnessError(error.message, error.code, { cause: error });
          throw error;
        }
      },
    });
  }
}
