import { defineConfig } from 'vite';

// The React build (decision record 0065): ES modules, one file per source file,
// and every CSS Module compiled into one styles.css. React and the other
// packages stay external. Nothing is minified, so the published code reads.
export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      cssFileName: 'styles',
    },
    cssCodeSplit: false,
    minify: false,
    sourcemap: true,
    emptyOutDir: true,
    rolldownOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^@squilp\/core($|\/)/],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
});
