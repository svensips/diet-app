import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { defineConfig } from 'vitest/config';

/** Serves the functions in api/ during `npm run dev`, the way the host does in production. */
const localApi = (): Plugin => ({
  name: 'local-api',
  configureServer(server) {
    const { ANTHROPIC_API_KEY, ACCESS_CODE } = loadEnv('development', process.cwd(), '');
    Object.assign(process.env, { ANTHROPIC_API_KEY, ACCESS_CODE });
    server.middlewares.use(async (req, res, next) => {
      const name = /^\/api\/(\w+)$/.exec(req.url ?? '')?.[1];
      if (!name || req.method !== 'POST') return next();
      try {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        const { POST } = await server.ssrLoadModule(`/api/${name}.ts`) as { POST: (r: Request) => Promise<Response> };
        const reply = await POST(new Request(`http://localhost${req.url}`, {
          method: 'POST', headers: { authorization: req.headers.authorization ?? '' }, body: Buffer.concat(chunks),
        }));
        res.writeHead(reply.status, { 'content-type': 'application/json' }).end(await reply.text());
      } catch (error) {
        next(error);
      }
    });
  },
});

/** Puts the program that runs the photo model next to the model in public/photo-model, without a copy in the repository. */
const photoRuntime = (): Plugin => {
  const read = () => readFile(createRequire(import.meta.url).resolve('onnxruntime-web/ort-wasm-simd-threaded.wasm'));
  return {
    name: 'photo-runtime',
    // The library names its own copy, which the build would put inside the page as text.
    transform: {
      order: 'pre',
      handler: (code, id) => (/onnxruntime-web.*\.mjs/.test(id)
        ? { code: code.replaceAll(/new URL\("[^"]+\.wasm",\s*import\.meta\.url\)/g, 'new URL("photo-model/runtime.wasm", document.baseURI)'), map: null }
        : null),
    },
    configureServer(server) {
      server.middlewares.use('/photo-model/runtime.wasm', async (_req, res) => {
        res.writeHead(200, { 'content-type': 'application/wasm' }).end(await read());
      });
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'photo-model/runtime.wasm', source: await read() });
    },
  };
};

// `--mode preview` builds one HTML file for sharing a preview, with the photo model beside it.
export default defineConfig(({ mode }) => ({
  plugins: [react(), localApi(), photoRuntime(), ...(mode === 'preview' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'preview' ? 'dist-preview' : 'dist' },
  test: { environment: 'node', include: ['{src,server}/**/*.test.ts'] },
}));
