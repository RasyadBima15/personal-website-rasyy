// Adds this project's MCP server to the Claude Desktop settings: node mcp/connect.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const { APPDATA = '', LOCALAPPDATA = '' } = process.env;
const packages = path.join(LOCALAPPDATA, 'Packages');

// The Windows package version of Claude keeps its settings in its own Packages folder
const folders = [
  path.join(APPDATA, 'Claude'),
  ...(fs.existsSync(packages) ? fs.readdirSync(packages) : [])
    .filter((name) => /claude/i.test(name))
    .map((name) => path.join(packages, name, 'LocalCache', 'Roaming', 'Claude')),
].filter((folder) => fs.existsSync(folder));

if (!folders.length) {
  console.error('Folder setelan Claude Desktop tidak ditemukan. Tidak ada yang diubah.');
  process.exit(1);
}

for (const folder of folders) {
  const file = path.join(folder, 'claude_desktop_config.json');
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '') : '';
  let config;
  try {
    config = text.trim() ? JSON.parse(text) : {};
  } catch {
    console.error(`Isi file ini bukan JSON yang benar, jadi tidak diubah: ${file}`);
    process.exitCode = 1;
    continue;
  }

  if (text) fs.copyFileSync(file, `${file}.backup-${Date.now()}`);
  config.mcpServers = {
    ...config.mcpServers,
    'portfolio-admin': {
      command: 'node',
      args: [path.join(root, 'node_modules', 'tsx', 'dist', 'cli.mjs'), path.join(root, 'mcp', 'server.ts')],
    },
  };
  fs.writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`);
  console.log(`Berhasil. portfolio-admin ditambahkan ke: ${file}`);
}
