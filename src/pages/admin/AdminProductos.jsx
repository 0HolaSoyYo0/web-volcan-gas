import { useEffect, useState } from 'react';
import { Container, Table, Button, Form, Modal, Alert, Spinner, Badge } from 'react-bootstrap';
import { productoService } from '../../services/productoService.js';

const estadoInicial = {
  nombre: '',
  precioRecarga: '',
  precioNuevo: '',
  capacidad: '',
  descripcion: '',
  imagen: '',
};

export default function AdminProductos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [mostrarModal, setMostrarModal] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(estadoInicial);

  const cargarProductos = async () => {
    setCargando(true);
    setError('');
    try {
      const data = await productoService.obtenerTodos();
      setProductos(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al cargar los productos desde la API.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const abrirNuevo = () => {
    setEditandoId(null);
    setForm(estadoInicial);
    setError('');
    setMostrarModal(true);
  };

  const abrirEditar = (p) => {
    setEditandoId(p.id);
    setForm({
      nombre: p.nombre || '',
      precioRecarga: p.precioRecarga ?? '',
      precioNuevo: p.precioNuevo ?? '',
      capacidad: p.capacidad ?? '',
      descripcion: p.descripcion || '',
      imagen: p.imagen || '',
    });
    setError('');
    setMostrarModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');
    setGuardando(true);

    const payload = {
      nombre: form.nombre.trim(),
      precioRecarga: Number(form.precioRecarga),
      precioNuevo: Number(form.precioNuevo),
      capacidad: Number(form.capacidad),
      descripcion: form.descripcion.trim(),
      imagen: form.imagen.trim(),
    };

    try {
      if (editandoId) {
        await productoService.actualizar(editandoId, payload);
        setExito('Producto actualizado correctamente en MySQL.');
      } else {
        await productoService.crear(payload);
        setExito('Producto creado correctamente en MySQL.');
      }
      setMostrarModal(false);
      await cargarProductos();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo guardar el producto. Verifica los campos.');
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar "${nombre}" del catálogo?`)) return;
    setError('');
    setExito('');
    try {
      await productoService.eliminar(id);
      setExito('Producto eliminado correctamente.');
      await cargarProductos();
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo eliminar el producto.');
    }
  };

  return (
    <Container className="py-5 text-start">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h1 className="h2 fw-bold mb-1">Administración de Productos</h1>
          <p className="text-muted mb-0">Panel exclusivo para rol ADMIN · CRUD conectado a MySQL</p>
        </div>
        <Button variant="primary" className="fw-semibold" onClick={abrirNuevo}>
          + Nuevo Producto
        </Button>
      </div>

      {exito && (
        <Alert variant="success" dismissible onClose={() => setExito('')}>
          {exito}
        </Alert>
      )}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {cargando ? (
        <div className="text-center py-5">
          <Spinner animation="border" />
          <p className="mt-2 text-muted">Cargando productos...</p>
        </div>
      ) : (
        <div className="table-responsive shadow-sm rounded">
          <Table striped bordered hover className="align-middle mb-0">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Capacidad</th>
                <th>Precio Recarga</th>
                <th>Precio Nuevo</th>
                <th className="text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No hay productos registrados.
                  </td>
                </tr>
              ) : (
                productos.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td className="fw-semibold">{p.nombre}</td>
                    <td>
                      <Badge bg="warning" text="dark">{p.capacidad} kg</Badge>
                    </td>
                    <td>${Number(p.precioRecarga || 0).toLocaleString('es-CL')}</td>
                    <td>${Number(p.precioNuevo || 0).toLocaleString('es-CL')}</td>
                    <td className="text-center">
                      <div className="d-inline-flex gap-2">
                        <Button size="sm" variant="warning" onClick={() => abrirEditar(p)}>
                          Editar
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleEliminar(p.id, p.nombre)}>
                          Eliminar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      )}

      <Modal show={mostrarModal} onHide={() => setMostrarModal(false)} centered>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>{editandoId ? 'Editar Producto' : 'Nuevo Producto'}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                required
                placeholder="Ej: Cilindro de Gas 15 kg"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Capacidad (kg)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                required
                placeholder="Ej: 15"
                value={form.capacidad}
                onChange={(e) => setForm({ ...form, capacidad: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Precio Recarga ($)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                required
                placeholder="Ej: 26500"
                value={form.precioRecarga}
                onChange={(e) => setForm({ ...form, precioRecarga: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Precio Cilindro Nuevo ($)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                required
                placeholder="Ej: 55000"
                value={form.precioNuevo}
                onChange={(e) => setForm({ ...form, precioNuevo: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                required
                placeholder="Descripción breve del cilindro..."
                value={form.descripcion}
                onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>URL de Imagen (opcional)</Form.Label>
              <Form.Control
                placeholder="https://... (si se deja vacío se asigna por capacidad)"
                value={form.imagen}
                onChange={(e) => setForm({ ...form, imagen: e.target.value })}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setMostrarModal(false)} disabled={guardando}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={guardando}>
              {guardando ? 'Guardando...' : 'Guardar'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
}
