/** Ruta a un archivo de /public que funciona en cualquier subcarpeta del hosting. */
export const asset = (p: string) => import.meta.env.BASE_URL + p.replace(/^\/+/, '')
