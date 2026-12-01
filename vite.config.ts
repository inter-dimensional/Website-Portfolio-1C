import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const portfolioDir = path.resolve(__dirname, 'portfolio');
  const distDir = path.resolve(__dirname, 'dist');

  return {
    root: portfolioDir,
    build: {
      outDir: distDir,
      emptyOutDir: true,
    },
    plugins: [
      {
        name: 'copy-vanilla-portfolio-script',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const srcScript = path.resolve(portfolioDir, 'script.js');
          const distScript = path.resolve(distDir, 'script.js');
          if (fs.existsSync(distDir) && fs.existsSync(srcScript)) {
            fs.copyFileSync(srcScript, distScript);
          }
        },
      },
    ],
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
