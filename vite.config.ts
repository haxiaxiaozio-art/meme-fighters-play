import {defineConfig} from 'vite';
export default defineConfig({
  base: './',
  build: { rolldownOptions: { input: ['index.html', 'demos/taideng/index.html'] } },
});
