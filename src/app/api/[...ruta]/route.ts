import { conManejoErrores } from '../../../api/manejador';
import { ErrorDominio } from '../../../domain/errores';

// Cualquier ruta bajo /api que no existe (/api/noexiste, /api/tareas/1/noexiste…). Las rutas
// concretas tienen prioridad sobre esta, así que solo responde cuando ninguna coincide: un
// 404 con el formato común de errores de la API, en vez de la página 404 en HTML.
const rutaDesconocida = conManejoErrores(async (req) => {
  const { pathname } = new URL(req.url);
  throw new ErrorDominio('NO_ENCONTRADO', `La ruta ${req.method} ${pathname} no existe`);
});

export const GET = rutaDesconocida;
export const POST = rutaDesconocida;
export const PUT = rutaDesconocida;
export const PATCH = rutaDesconocida;
export const DELETE = rutaDesconocida;
