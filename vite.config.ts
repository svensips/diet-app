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

// `--mode preview` builds one self-contained HTML file for sharing a preview.
export default defineConfig(({ mode }) => ({
  plugins: [react(), localApi(), ...(mode === 'preview' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'preview' ? 'dist-preview' : 'dist' },
  test: { environment: 'node', include: ['{src,server}/**/*.test.ts'] },
}));
