import api from './api';

export const ventaService = {
  obtenerTodas: async () => {
    const { data } = await api.get('/ventas/obtener');
    return data;
  },

  obtenerPorId: async (id) => {
    const { data } = await api.get(`/ventas/obtener/${id}`);
    return data;
  },

  crear: async (venta) => {
    const { data } = await api.post('/ventas/crear', venta);
    return data;
  },

  actualizar: async (id, venta) => {
    const { data } = await api.put(`/ventas/actualizar/${id}`, venta);
    return data;
  },

  eliminar: async (id) => {
    await api.delete(`/ventas/borrar/${id}`);
  },
};
