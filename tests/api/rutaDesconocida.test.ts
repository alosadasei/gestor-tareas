import { describe, expect, it } from 'vitest';
import * as rutaDesconocida from '../../src/app/api/[...ruta]/route';
import { peticion } from './apiDePrueba';

// Que Next envíe aquí las rutas que no existen se comprueba en e2e/api.spec.ts.
describe('/api/[...ruta]', () => {
  const conRuta = (ruta: string) => ({ params: Promise.resolve({ ruta: ruta.split('/') }) });

  it.each(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const)(
    '%s responde 404 con el formato común de errores',
    async (metodo) => {
      const respuesta = await rutaDesconocida[metodo](
        peticion(metodo, '/api/tareas/1/noexiste'),
        conRuta('tareas/1/noexiste'),
      );

      expect(respuesta.status).toBe(404);
      expect(respuesta.headers.get('content-type')).toMatch(/^application\/json/);
      const { error } = await respuesta.json();
      expect(error).toEqual({
        code: 'NO_ENCONTRADO',
        message: `La ruta ${metodo} /api/tareas/1/noexiste no existe`,
        requestId: expect.any(String),
      });
      expect(respuesta.headers.get('x-request-id')).toBe(error.requestId);
    },
  );
});
