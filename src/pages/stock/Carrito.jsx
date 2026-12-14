import { useState, useEffect } from 'react';
import { Table, Button, Card, Alert, Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { ventaService } from '../../services/ventaService.js';

function Carrito() {
	const [carrito, setCarrito] = useState(() => {
		try {
			const datosGuardados = localStorage.getItem('carrito_volcan');
			return datosGuardados ? JSON.parse(datosGuardados) : [];
		} catch {
			return [];
		}
	});

	const [tipoPago, setTipoPago] = useState('EFECTIVO');
	const [procesando, setProcesando] = useState(false);
	const [errorApi, setErrorApi] = useState('');
	const [compraFinalizada, setCompraFinalizada] = useState(false);

	useEffect(() => {
		localStorage.setItem('carrito_volcan', JSON.stringify(carrito));
		window.dispatchEvent(new Event('carritoActualizado'));
	}, [carrito]);

	const cambiarCantidad = (idProducto, modificacion) => {
		setCarrito((prev) =>
			prev
				.map((item) => {
					if (item.id === idProducto) {
						return { ...item, cantidad: item.cantidad + modificacion };
					}
					return item;
				})
				.filter((item) => item.cantidad > 0)
		);
	};

	const eliminarDelCarrito = (idProducto) => {
		setCarrito((prev) => prev.filter((item) => item.id !== idProducto));
	};

	const vaciarCarrito = () => {
		if (window.confirm('¿Estás seguro de que deseas vaciar el carrito?')) {
			setCarrito([]);
		}
	};

	const finalizarCompra = async () => {
		setProcesando(true);
		setErrorApi('');
		try {
			const ahora = new Date().toISOString().slice(0, 19);
			for (const item of carrito) {
				const precioUnitario = Number(item.precio);
				const subtotal = precioUnitario * item.cantidad;
				await ventaService.crear({
					cantidad: item.cantidad,
					precio: precioUnitario,
					subtotal,
					total: subtotal,
					fecha: ahora,
					tipoPago,
					fechaPago: ahora,
				});
			}
			setCarrito([]);
			setCompraFinalizada(true);
		} catch (err) {
			setErrorApi(
				err.response?.data?.message ||
					'No se pudo registrar tu compra en el servidor. Verifica tu sesión e intenta nuevamente.'
			);
		} finally {
			setProcesando(false);
		}
	};

	const totalGeneral = carrito.reduce(
		(acumulado, item) => acumulado + Number(item.precio) * item.cantidad,
		0
	);

	return (
		<section className="container py-5">
			<h1 className="fw-bold mb-4">Carrito de Compras</h1>

			{compraFinalizada && (
				<Alert variant="success" onClose={() => setCompraFinalizada(false)} dismissible>
					<strong>¡Muchas gracias por tu compra en Gas El Volcán!</strong> Tu pedido quedó registrado correctamente.
				</Alert>
			)}

			{errorApi && (
				<Alert variant="danger" onClose={() => setErrorApi('')} dismissible>
					{errorApi}
				</Alert>
			)}

			{carrito.length === 0 ? (
				<Card className="text-center p-5 shadow-sm border-0">
					<Card.Body>
						<h3 className="mb-3">Tu carrito está actualmente vacío</h3>
						<p className="text-muted mb-4">
							Revisa nuestro catálogo y añade los cilindros de gas que necesites.
						</p>
						<Button as={Link} to="/productos" variant="primary" size="lg">
							Ir al Catálogo de Productos
						</Button>
					</Card.Body>
				</Card>
			) : (
				<div>
					<div className="table-responsive shadow-sm rounded mb-4">
						<Table hover className="align-middle mb-0">
							<thead className="table-dark">
								<tr>
									<th>Producto</th>
									<th>Precio Unitario</th>
									<th className="text-center">Cantidad</th>
									<th>Subtotal</th>
									<th className="text-center">Acción</th>
								</tr>
							</thead>
							<tbody>
								{carrito.map((item) => (
									<tr key={item.id}>
										<td className="fw-semibold">{item.nombre}</td>
										<td>${Number(item.precio).toLocaleString('es-CL')}</td>
										<td className="text-center">
											<div className="d-inline-flex align-items-center gap-2 border rounded px-2 py-1">
												<Button
													variant="outline-secondary"
													size="sm"
													className="px-2 py-0 border-0 fw-bold"
													onClick={() => cambiarCantidad(item.id, -1)}
													disabled={procesando}
												>
													-
												</Button>
												<span className="fw-semibold px-2">{item.cantidad}</span>
												<Button
													variant="outline-secondary"
													size="sm"
													className="px-2 py-0 border-0 fw-bold"
													onClick={() => cambiarCantidad(item.id, 1)}
													disabled={procesando}
												>
													+
												</Button>
											</div>
										</td>
										<td className="fw-bold text-primary">
											${(Number(item.precio) * item.cantidad).toLocaleString('es-CL')}
										</td>
										<td className="text-center">
											<Button
												variant="outline-danger"
												size="sm"
												onClick={() => eliminarDelCarrito(item.id)}
												disabled={procesando}
											>
												Quitar
											</Button>
										</td>
									</tr>
								))}
							</tbody>
						</Table>
					</div>

					<Card className="p-4 shadow-sm border-0 mb-4">
						<div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
							<div className="d-flex align-items-center gap-3 flex-wrap">
								<h4 className="mb-0">
									Total a pagar:{' '}
									<span className="text-primary fw-bold">
										${totalGeneral.toLocaleString('es-CL')}
									</span>
								</h4>

								<Form.Select
									aria-label="Método de pago"
									value={tipoPago}
									onChange={(e) => setTipoPago(e.target.value)}
									style={{ width: 'auto' }}
									disabled={procesando}
								>
									<option value="EFECTIVO">Efectivo</option>
									<option value="DEBITO">Tarjeta Débito</option>
									<option value="CREDITO">Tarjeta Crédito</option>
									<option value="TRANSFERENCIA">Transferencia</option>
								</Form.Select>
							</div>

							<div className="d-flex gap-2 flex-wrap">
								<Button as={Link} to="/productos" variant="outline-secondary" disabled={procesando}>
									← Seguir Comprando
								</Button>
								<Button variant="outline-danger" onClick={vaciarCarrito} disabled={procesando}>
									Vaciar Carrito
								</Button>
								<Button
									variant="success"
									size="lg"
									className="fw-bold px-4"
									onClick={finalizarCompra}
									disabled={procesando}
								>
									{procesando ? 'Procesando...' : 'Proceder al Pago'}
								</Button>
							</div>
						</div>
					</Card>
				</div>
			)}
		</section>
	);
}

export default Carrito;
