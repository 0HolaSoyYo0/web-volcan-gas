import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Navbar, Nav, Container } from "react-bootstrap";
import logoImg from '../assets/img/logo.png';
import { useAuth } from './context/AuthContext.jsx';
import './style/Header.css';

function Header({ nombre, subtitulo, itemsMenu }) {
	const { estaAutenticado, rol, usuario, logout } = useAuth();
	const navigate = useNavigate();

	const [modoOscuro, setModoOscuro] = useState(
		localStorage.getItem('tema') === 'oscuro' || localStorage.getItem('theme') === 'dark'
	);

	useEffect(() => {
		document.documentElement.classList.toggle('tema-oscuro', modoOscuro);
		localStorage.setItem('tema', modoOscuro ? 'oscuro' : 'claro');
	}, [modoOscuro]);

	const [totalCarrito, setTotalCarrito] = useState(() => {
		try {
			const guardados = JSON.parse(localStorage.getItem('carrito_volcan')) || [];
			return guardados.reduce((acc, item) => acc + (item.cantidad || 0), 0);
		} catch {
			return 0;
		}
	});

	useEffect(() => {
		const actualizarContador = () => {
			try {
				const guardados = JSON.parse(localStorage.getItem('carrito_volcan')) || [];
				setTotalCarrito(guardados.reduce((acc, item) => acc + (item.cantidad || 0), 0));
			} catch {
				setTotalCarrito(0);
			}
		};

		window.addEventListener('storage', actualizarContador);
		window.addEventListener('carritoActualizado', actualizarContador);

		return () => {
			window.removeEventListener('storage', actualizarContador);
			window.removeEventListener('carritoActualizado', actualizarContador);
		};
	}, []);

	const enlacesVisibles = itemsMenu.filter((item) => {
		if (item.publico) return true;
		if (!estaAutenticado) return false;
		return item.roles?.includes(rol);
	});

	const handleLogout = () => {
		logout();
		navigate('/login');
	};

	return (
		<Navbar expand="lg" className="header-contenedor">
			<Container className="d-flex justify-content-between align-items-center flex-wrap gap-2">
				{/* Logo a la izquierda */}
				<NavLink to="/" className="header-marca">
					<img src={logoImg} alt={nombre} className="header-logo" />
					<div className="header-identidad">
						<h1 className="h4 fw-bold mb-0">{nombre}</h1>
						<p className="small mb-0">{subtitulo}</p>
					</div>
				</NavLink>

				{/* Menú hacia la derecha */}
				<Nav className="header-navegacion d-flex flex-row flex-wrap align-items-center gap-2">
					{enlacesVisibles.map((item) => (
						<NavLink
							key={item.path}
							to={item.path}
							className="nav-link header-enlace fw-semibold"
						>
							{item.label}
						</NavLink>
					))}

					{/* Botón para alternar tema */}
					<button
						type="button"
						className="header-boton-tema"
						onClick={() => setModoOscuro((estaOscuro) => !estaOscuro)}
						aria-label={modoOscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
					>
						{modoOscuro ? '☀️' : '🌙'}
					</button>

					{/* Botón de carrito */}
					<NavLink
						to="/carrito"
						className="header-boton-carrito"
						aria-label="Ver carrito de compras"
					>
						<span>🛒 Carrito</span>
						{totalCarrito > 0 && (
							<span className="badge-contador-carrito">
								{totalCarrito}
							</span>
						)}
					</NavLink>

					{/* Controles de autenticación y cierre de sesión */}
					{!estaAutenticado ? (
						<div className="d-flex align-items-center gap-2 ms-1">
							<NavLink to="/login" className="header-boton-sesion">
								Ingresar
							</NavLink>
							<NavLink to="/register" className="header-boton-registro">
								Registrarse
							</NavLink>
						</div>
					) : (
						<div className="d-flex align-items-center gap-2 ms-1">
							<span className="header-usuario-info">
								{usuario?.nombre || usuario?.email} ({rol})
							</span>
							<button
								type="button"
								className="header-boton-logout"
								onClick={handleLogout}
							>
								Cerrar sesión
							</button>
						</div>
					)}
				</Nav>
			</Container>
		</Navbar>
	);
}

export default Header;
