import api from './api';

export const clienteService = {
  obtenerTodos: async () => {
    const { data } = await api.get('/clientes/obtener');
    return data;
  },

  obtenerPorId: async (id) => {
    const { data } = await api.get(`/clientes/obtener/${id}`);
    return data;
  },

  crear: async (cliente) => {
    const { data } = await api.post('/clientes/crear', cliente);
    return data;
  },

  actualizar: async (id, cliente) => {
    const { data } = await api.put(`/clientes/actualizar/${id}`, cliente);
    return data;
  },

  eliminar: async (id) => {
    await api.delete(`/clientes/borrar/${id}`);
  },
};
