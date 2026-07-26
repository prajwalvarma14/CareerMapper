import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'fs';
import path from 'path';

// Load env vars so the local API plugin can read them
const env = loadEnv('development', process.cwd(), '');
// Expose all needed env vars to the serverless API functions
const envKeys = [
  'GROQ_API_KEY',
  'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY',
  'VITE_JOBMARKET_SUPABASE_URL', 'VITE_JOBMARKET_SUPABASE_ANON_KEY',
];
for (const key of envKeys) {
  if (env[key]) process.env[key] = env[key];
}

// Custom Vite plugin to handle Vercel-like API routes locally
const vercelApiPlugin = () => ({
  name: 'vercel-api-plugin',
  configureServer(server: any) {
    server.middlewares.use(async (req: any, res: any, next: any) => {
      if (req.url && req.url.startsWith('/api/')) {
        try {
          const urlPath = req.url.split('?')[0];
          const filePath = path.join(process.cwd(), urlPath + '.js');
          
          if (fs.existsSync(filePath)) {
            // Parse JSON body
            const buffers = [];
            for await (const chunk of req) {
              buffers.push(chunk);
            }
            const data = Buffer.concat(buffers).toString();
            req.body = data ? JSON.parse(data) : {};
            
            // Add req.query parsing
            try {
              const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
              req.query = Object.fromEntries(parsedUrl.searchParams);
            } catch (e) {
              req.query = {};
            }
            
            // Mock Vercel's Express-like res methods
            res.status = (code: number) => {
              res.statusCode = code;
              return res;
            };
            res.json = (data: any) => {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
            };

            const moduleUrl = 'file://' + filePath.replace(/\\/g, '/') + '?update=' + Date.now();
            const module = await import(moduleUrl);
            await module.default(req, res);
            return;
          }
        } catch (e: any) {
          console.error('API Error:', e);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'Internal Server Error', details: e.message }));
          return;
        }
      }
      next();
    });
  }
});

// https://vite.dev/config/
export default defineConfig(async () => {
  const plugins = [react(), tailwindcss(), vercelApiPlugin()];
  try {
    // @ts-ignore
    const m = await import('./.vite-source-tags.js');
    plugins.push(m.sourceTags());
  } catch {}
  return { 
    plugins,
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          app: path.resolve(__dirname, 'app.html'),
          companies: path.resolve(__dirname, 'companies.html')
        }
      }
    }
  };
})
