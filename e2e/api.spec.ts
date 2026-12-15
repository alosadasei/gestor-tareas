import { expect, test } from '@playwright/test';

// El enrutado de verdad de Next: qué responde a cada ruta de /api. La respuesta de la ruta
// comodín en sí se prueba en tests/api/rutaDesconocida.test.ts.

test.describe('rutas de la API que no existen', () => {
  for (const [metodo, ruta] of [
    ['GET', '/api/noexiste'],
    ['GET', '/api/tareas/1/noexiste'],
    ['POST', '/api/noexiste/a/b'],
    ['DELETE', '/api/usuarios/1'],
  ] as const) {
    test(`${metodo} ${ruta} responde 404 en JSON`, async ({ request }) => {
      const respuesta = await request.fetch(ruta, { method: metodo });

      expect(respuesta.status()).toBe(404);
      expect(respuesta.headers()['content-type']).toMatch(/^application\/json/);
      const { error } = await respuesta.json();
      expect(error).toMatchObject({
        code: 'NO_ENCONTRADO',
        message: `La ruta ${metodo} ${ruta} no existe`,
      });
      expect(error.requestId).toBe(respuesta.headers()['x-request-id']);
    });
  }

  test('las rutas que sí existen siguen respondiendo ellas', async ({ request }) => {
    expect((await request.get('/api/health')).status()).toBe(200);
    expect((await request.get('/api/tareas?tamanoPagina=1')).status()).toBe(200);
    expect(await (await request.get('/api/openapi.json')).json()).toHaveProperty('openapi');

    // El 404 de un recurso que no existe es el de su ruta, no el de la comodín.
    const tarea = await request.get('/api/tareas/999999');
    expect(tarea.status()).toBe(404);
    expect((await tarea.json()).error.message).toBe('Tarea 999999 no existe');
  });

  test('fuera de /api, una página que no existe sigue siendo la 404 en HTML', async ({ request }) => {
    const respuesta = await request.get('/noexiste');
    expect(respuesta.status()).toBe(404);
    expect(respuesta.headers()['content-type']).toMatch(/^text\/html/);
  });
});
