#!/usr/bin/env node
// Lightweight MCP client to talk to Supabase MCP server over stdio.
// - Spawns: npx -y @supabase/mcp-server-supabase@latest --read-only --project-ref=...
// - Sends MCP initialize, lists tools, and attempts a SQL query to validate state.

import { spawn } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

// Read SUPABASE_ACCESS_TOKEN from env or .env.local fallback
function getSupabaseAccessToken() {
  if (process.env.SUPABASE_ACCESS_TOKEN) return process.env.SUPABASE_ACCESS_TOKEN;
  const envLocalPath = path.resolve(process.cwd(), '.env.local');
  if (existsSync(envLocalPath)) {
    const content = readFileSync(envLocalPath, 'utf8');
    const match = content.match(/^SUPABASE_ACCESS_TOKEN\s*=\s*"?([^"\n\r]+)"?/m);
    if (match) return match[1];
  }
  // Fallback: try .mcp.json
  try {
    const mcp = JSON.parse(readFileSync(path.resolve(process.cwd(), '.mcp.json'), 'utf8'));
    const token = mcp?.mcpServers?.supabase?.env?.SUPABASE_ACCESS_TOKEN;
    if (token) return token;
  } catch {}
  return null;
}

// Project ref from .mcp.json or default (repo value)
function getProjectRef() {
  try {
    const mcp = JSON.parse(readFileSync(path.resolve(process.cwd(), '.mcp.json'), 'utf8'));
    const args = mcp?.mcpServers?.supabase?.args || [];
    const i = args.indexOf('--project-ref');
    if (i !== -1 && args[i+1]) return args[i+1];
  } catch {}
  return 'qcwczjxopjlbaeufcatn';
}

// LSP/MCP framing: Content-Length header + JSON body
function encodeMessage(obj) {
  const json = JSON.stringify(obj);
  return `Content-Length: ${Buffer.byteLength(json, 'utf8')}\r\n\r\n${json}`;
}

// Simple MCP client over stdio
class MCPClient {
  constructor(cmd, args, env) {
    this.proc = spawn(cmd, args, { env, stdio: 'pipe' });
    this.buffer = Buffer.alloc(0);
    this.nextId = 1;
    this.pending = new Map();

    this.proc.stdout.on('data', (chunk) => this._onData(chunk));
    this.proc.stderr.on('data', (d) => process.stderr.write(d));
    this.proc.on('exit', (code) => {
      if (code !== 0) {
        console.error(`MCP server exited with code ${code}`);
      }
    });
  }

  _onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    while (true) {
      const headerEnd = this.buffer.indexOf('\r\n\r\n');
      if (headerEnd === -1) return;
      const header = this.buffer.slice(0, headerEnd).toString('utf8');
      const match = header.match(/Content-Length:\s*(\d+)/i);
      if (!match) {
        // drop invalid
        this.buffer = this.buffer.slice(headerEnd + 4);
        continue;
      }
      const length = parseInt(match[1], 10);
      const start = headerEnd + 4;
      const end = start + length;
      if (this.buffer.length < end) return; // wait more
      const body = this.buffer.slice(start, end).toString('utf8');
      this.buffer = this.buffer.slice(end);
      try {
        const msg = JSON.parse(body);
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) reject(new Error(msg.error.message || 'MCP error'));
          else resolve(msg.result);
        } else {
          // notifications are ignored for this script
        }
      } catch (e) {
        console.error('Failed to parse MCP message:', e);
      }
    }
  }

  async request(method, params = {}) {
    const id = this.nextId++;
    const payload = { jsonrpc: '2.0', id, method, params };
    const msg = encodeMessage(payload);
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.proc.stdin.write(msg, 'utf8');
    });
  }
}

async function main() {
  const token = getSupabaseAccessToken();
  const projectRef = getProjectRef();
  if (!token) {
    console.error('Missing SUPABASE_ACCESS_TOKEN. Add it to .env.local or .mcp.json.');
    process.exit(1);
  }

  console.log('Starting Supabase MCP server (read-only)...');
  const env = { ...process.env, SUPABASE_ACCESS_TOKEN: token };

  // Prefer locally installed binary (Option A), fallback to npx
  let cmd = 'npx';
  let args = ['-y', '@supabase/mcp-server-supabase@latest', '--project-ref', projectRef];

  try {
    const localPkgJsonPath = path.resolve(process.cwd(), 'node_modules', '@supabase', 'mcp-server-supabase', 'package.json');
    if (existsSync(localPkgJsonPath)) {
      const pkg = JSON.parse(readFileSync(localPkgJsonPath, 'utf8'));
      const binField = pkg.bin;
      let binRel = null;
      if (typeof binField === 'string') binRel = binField;
      else if (binField && typeof binField === 'object') {
        // take first bin path
        const first = Object.values(binField)[0];
        if (typeof first === 'string') binRel = first;
      }
      if (binRel) {
        const binPath = path.resolve(path.dirname(localPkgJsonPath), binRel);
        cmd = process.execPath; // node
        args = [binPath, '--project-ref', projectRef];
        console.log('Using local MCP server binary:', binPath);
      } else {
        console.log('Local package found but bin not resolved, using npx fallback.');
      }
    }
  } catch (e) {
    console.log('Local MCP server resolution failed, using npx fallback.');
  }

  const client = new MCPClient(cmd, args, env);

  // 1) initialize
  const initResult = await client.request('initialize', {
    protocolVersion: '2024-10-07',
    capabilities: {},
    clientInfo: { name: 'codex-cli', version: '0.1.0' },
  });
  console.log('MCP initialize ok:', initResult?.serverInfo || initResult);

  // 2) list tools
  const tools = await client.request('tools/list', {});
  console.log('Available tools:', tools?.tools?.map(t => t.name));

  // Find a SQL-like tool
  const toolList = tools?.tools || [];
  const sqlTool = toolList.find(t => /sql/i.test(t.name)) || toolList[0];
  if (!sqlTool) {
    console.error('No tools available from Supabase MCP server.');
    process.exit(2);
  }
  console.log('Using tool:', sqlTool.name);

  // Helper to call tool
  async function callTool(name, args) {
    const res = await client.request('tools/call', { name, arguments: args });
    return res;
  }

  // Try standard queries
  const queries = [
    {
      title: 'chatbot_config basic',
      q: "select name, primary_provider, length(system_prompt) as prompt_len from public.chatbot_config limit 1",
    },
    {
      title: 'user_chatbot_config count',
      q: "select count(*) as users from public.user_chatbot_config",
    },
    {
      title: 'latest user usage',
      q: "select user_id, daily_usage_count, daily_limit, updated_at from public.user_chatbot_config order by updated_at desc limit 1",
    },
  ];

  for (const { title, q } of queries) {
    try {
      const result = await callTool(sqlTool.name, { query: q });
      console.log(`\n[${title}]`);
      console.log(JSON.stringify(result, null, 2));
    } catch (e) {
      console.error(`Query failed [${title}]:`, e.message);
    }
  }

  console.log('\nSupabase MCP check complete.');
  process.exit(0);
}

main().catch((e) => {
  console.error('Fatal error:', e);
  process.exit(1);
});
