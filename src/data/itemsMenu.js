/**
 * Elementos de navegación del menú principal.
 *
 * Cada elemento define una ruta de navegación, el texto visible
 * y el control de visibilidad por sesión/rol.
 */
export const itemsMenu = [
  { path: "/", label: "Inicio", publico: true },
  { path: "/productos", label: "Catálogo", publico: true },
  { path: "/nosotros", label: "Nosotros", publico: true },
  { path: "/admin/productos", label: "Administrar Productos", roles: ["ADMIN"] },
];
