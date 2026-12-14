import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Row, Col, Button, Badge, Alert, Spinner, ButtonGroup } from 'react-bootstrap';
import { productoService } from '../../services/productoService.js';
import { obtenerImagenFallback, resolverImagenProducto } from '../../utils/imagenesProducto.js';
import './Productos.css';

function DetallesProducto() {
	const { id } = useParams();
	const [producto, setProducto] = useState(null);
	const [cargando, setCargando] = useState(true);
	const [error, setError] = useState('');

	const [modalidad, setModalidad] = useState('recarga'); // 'recarga' | 'nuevo'
	const [meGusta, setMeGusta] = useState(false);
	const [cantidad, setCantidad] = useState(1);
	const [alertaCarrito, setAlertaCarrito] = useState(false);

	useEffect(() => {
		const cargarDetalle = async () => {
			setCargando(true);
			setError('');
			try {
				const data = await productoService.obtenerPorId(id);
				setProducto(data);
			} catch (err) {
				setError(err.response?.data?.message || 'No se encontró el producto solicitado.');
			} finally {
				setCargando(false);
			}
		};
		cargarDetalle();
	}, [id]);

	const alternarMeGusta = () => setMeGusta((prev) => !prev);
	const incrementar = () => setCantidad((prev) => prev + 1);
	const decrementar = () => setCantidad((prev) => (prev > 1 ? prev - 1 : 1));

	if (cargando) {
		return (
			<section className="container py-5 text-center">
				<Spinner animation="border" role="status" />
				<p className="mt-2 text-muted">Cargando detalles del producto...</p>
			</section>
		);
	}

	if (error || !producto) {
		return (
			<section className="container py-5 text-center">
				<h2>Producto no encontrado</h2>
				<p className="text-muted">{error || 'El producto que buscas no existe o ha sido descontinuado.'}</p>
				<Button as={Link} to="/productos" variant="primary" className="mt-3">
					Volver al catálogo
				</Button>
			</section>
		);
	}

	const precioUnitario = Number(
		modalidad === 'recarga' ? producto.precioRecarga : producto.precioNuevo
	) || 0;
	const etiquetaModalidad = modalidad === 'recarga' ? 'Recarga' : 'Cilindro nuevo';
	const precioTotal = precioUnitario * cantidad;

	const agregarAlCarrito = () => {
		const carritoActual = JSON.parse(localStorage.getItem('carrito_volcan')) || [];
		const itemKey = `${producto.id}-${modalidad}`;
		const index = carritoActual.findIndex((item) => item.id === itemKey);

		if (index >= 0) {
			carritoActual[index].cantidad += cantidad;
		} else {
			carritoActual.push({
				id: itemKey,
				productoId: producto.id,
				nombre: `${producto.nombre} (${etiquetaModalidad})`,
				modalidad: etiquetaModalidad,
				precio: precioUnitario,
				cantidad,
			});
		}

		localStorage.setItem('carrito_volcan', JSON.stringify(carritoActual));
		window.dispatchEvent(new Event('carritoActualizado'));

		setAlertaCarrito(true);
		setTimeout(() => {
			setAlertaCarrito(false);
		}, 3500);
	};

	return (
		<section className="container py-5">
			<div className="mb-4 text-start">
				<Link to="/productos" className="text-decoration-none fw-semibold">
					← Volver al catálogo
				</Link>
			</div>

			{alertaCarrito && (
				<Alert variant="success" onClose={() => setAlertaCarrito(false)} dismissible>
					🛒 <strong>¡Agregado con éxito!</strong> Se añadieron <strong>{cantidad}</strong>{' '}
					{cantidad === 1 ? 'unidad' : 'unidades'} de <strong>{producto.nombre} ({etiquetaModalidad})</strong>{' '}
					al carrito (Total: <strong>${precioTotal.toLocaleString('es-CL')}</strong>).
				</Alert>
			)}

			<div className="detalle-producto text-start">
				<Row className="align-items-center g-5">
					<Col xs={12} md={6}>
						<div className="detalle-producto-marco-imagen">
							<img
								src={resolverImagenProducto(producto)}
								alt={producto.nombre}
								className="detalle-producto-imagen"
								onError={(e) => {
									e.currentTarget.onerror = null;
									e.currentTarget.src = obtenerImagenFallback(producto.capacidad);
								}}
							/>
						</div>
					</Col>

					<Col xs={12} md={6}>
						<div className="d-flex align-items-center gap-2 mb-2">
							<Badge bg="warning" text="dark" className="px-3 py-2 fs-6">
								Capacidad: {producto.capacidad} kg
							</Badge>
						</div>

						<h1 className="fw-bold mb-3">{producto.nombre}</h1>

						{/* Selector de modalidad: Recarga vs Cilindro Nuevo */}
						<div className="mb-3">
							<label className="fw-semibold d-block mb-2">Modalidad de compra:</label>
							<ButtonGroup>
								<Button
									variant={modalidad === 'recarga' ? 'primary' : 'outline-primary'}
									onClick={() => setModalidad('recarga')}
								>
									Recarga (${Number(producto.precioRecarga || 0).toLocaleString('es-CL')})
								</Button>
								<Button
									variant={modalidad === 'nuevo' ? 'primary' : 'outline-primary'}
									onClick={() => setModalidad('nuevo')}
								>
									Cilindro nuevo (${Number(producto.precioNuevo || 0).toLocaleString('es-CL')})
								</Button>
							</ButtonGroup>
						</div>

						<div className="producto-precio fs-2 mb-3">
							${precioUnitario.toLocaleString('es-CL')}{' '}
							<small className="fs-6 text-muted">c/u ({etiquetaModalidad}, IVA incluido)</small>
						</div>

						<div className="mb-4">
							<h5 className="fw-bold text-muted mb-2">Descripción del producto</h5>
							<p className="fs-5 lh-base">{producto.descripcion}</p>
						</div>

						{/* Selector de cantidad y cálculo dinámico */}
						<div className="mb-4 p-3 border rounded bg-light-subtle">
							<label className="fw-semibold d-block mb-2">Cantidad de cilindros:</label>
							<div className="d-flex align-items-center gap-4 flex-wrap">
								<div className="selector-cantidad">
									<button type="button" onClick={decrementar} aria-label="Disminuir cantidad">
										−
									</button>
									<span className="selector-cantidad-valor">{cantidad}</span>
									<button type="button" onClick={incrementar} aria-label="Aumentar cantidad">
										+
									</button>
								</div>

								<div>
									<span className="text-muted small d-block">Subtotal estimado:</span>
									<strong className="fs-5 text-primary">
										${precioTotal.toLocaleString('es-CL')}
									</strong>
								</div>
							</div>
						</div>

						{/* Botones de acción */}
						<div className="d-flex gap-3 flex-wrap align-items-center mt-3">
							<Button
								variant="primary"
								size="lg"
								className="fw-semibold px-4"
								onClick={agregarAlCarrito}
							>
								🛒 Agregar al carrito ({cantidad})
							</Button>

							<Button
								variant={meGusta ? 'danger' : 'outline-danger'}
								size="lg"
								className="fw-semibold px-4 d-flex align-items-center gap-2"
								onClick={alternarMeGusta}
							>
								<span>{meGusta ? '❤️' : '🤍'}</span>
								<span>{meGusta ? 'Te gusta' : 'Me gusta'}</span>
							</Button>
						</div>
					</Col>
				</Row>
			</div>
		</section>
	);
}

export default DetallesProducto;
