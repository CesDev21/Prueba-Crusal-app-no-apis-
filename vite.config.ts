import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    fs: {
      allow: [
        // Permitir servir archivos desde estas ubicaciones
        'L:/Corseli-app/corseli-app/public',
        'L:/Corseli-app/corseli-app/src',
        'L:/Corseli-app/corseli-app/node_modules'
      ]
    }
  }
});