import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)));
const distDir = resolve(rootDir, 'dist');

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

/** Gera um ícone PNG sólido válido (cor índigo institucional #4f46e5 com borda suave) usando apenas node:zlib. */
function generateSolidPng(size) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rowStride = 1 + size * 4;
  const raw = Buffer.alloc(rowStride * size);
  for (let y = 0; y < size; y++) {
    const rowStart = y * rowStride;
    raw[rowStart] = 0; // filter None
    for (let x = 0; x < size; x++) {
      const px = rowStart + 1 + x * 4;
      const isBorder = x === 0 || y === 0 || x === size - 1 || y === size - 1;
      raw[px] = isBorder ? 67 : 79; // R (#4338ca / #4f46e5)
      raw[px + 1] = isBorder ? 56 : 70; // G
      raw[px + 2] = isBorder ? 202 : 229; // B
      raw[px + 3] = 255; // A
    }
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const idat = deflateSync(raw);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

rmSync(distDir, { recursive: true, force: true });
mkdirSync(resolve(distDir, 'icons'), { recursive: true });

// 1. Painel Lateral React + Tailwind v4 com caminhos relativos (MV3 CSP)
await build({
  root: rootDir,
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: distDir,
    emptyOutDir: false,
    rollupOptions: {
      input: {
        sidepanel: resolve(rootDir, 'sidepanel.html'),
      },
    },
  },
});

// 2. Content script auto-contido em IIFE
await build({
  root: rootDir,
  configFile: false,
  build: {
    outDir: distDir,
    emptyOutDir: false,
    minify: true,
    lib: {
      entry: resolve(rootDir, 'src/content.ts'),
      name: 'FiorilliCopilotContent',
      formats: ['iife'],
      fileName: () => 'content.js',
    },
  },
});

// 3. Service Worker background.js auto-contido em IIFE
await build({
  root: rootDir,
  configFile: false,
  build: {
    outDir: distDir,
    emptyOutDir: false,
    minify: true,
    lib: {
      entry: resolve(rootDir, 'src/background.ts'),
      name: 'FiorilliCopilotBackground',
      formats: ['iife'],
      fileName: () => 'background.js',
    },
  },
});

// 4. Manifest e ícones PNG reais
copyFileSync(resolve(rootDir, 'public/manifest.json'), resolve(distDir, 'manifest.json'));
mkdirSync(resolve(distDir, 'icons'), { recursive: true });
for (const size of [16, 48, 128]) {
  copyFileSync(resolve(rootDir, 'public/icons', `icon${size}.png`), resolve(distDir, 'icons', `icon${size}.png`));
}

console.log(`Extensão compilada em ${distDir}`);
