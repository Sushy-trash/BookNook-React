import { useEffect, useState } from 'react';
import Logo from '../component/Logo';
import { obtenerProductos } from '../service/api';
import './Admin.css';

export default function Admin({
    usuarioActual,
    token,
    onVolver
}) {

    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const esAdministrador =
        usuarioActual?.rol === 'ADMINISTRADOR';

    const esVendedor =
        usuarioActual?.rol === 'VENDEDOR';

    useEffect(() => {
        async function cargarProductos() {
            setCargando(true);
            setError('');

            try {
                const datos = await obtenerProductos(token);
                setProductos(datos);
            } catch (error) {
                setError(error.message);
            } finally {
                setCargando(false);
            }
        }

        if (esAdministrador || esVendedor) {
            cargarProductos();
        }
    }, [token, esAdministrador, esVendedor]);

    if (!esAdministrador && !esVendedor) {
        return (
            <main className="container py-5">
                <div className="alert alert-danger">
                    No tienes permisos para acceder a este panel.
                </div>

                <button
                    className="btn btn-dark"
                    onClick={onVolver}
                >
                    Volver
                </button>
            </main>
        );
    }

    return (
        <div className="admin-page">

            <header className="site-header">
                <div className="container py-3 d-flex flex-wrap justify-content-between align-items-center gap-3">

                    <a href="/" className="navbar-brand">
                        <Logo />
                    </a>

                    <button
                        className="btn btn-outline-dark"
                        onClick={onVolver}
                    >
                        Volver al sitio
                    </button>

                </div>
            </header>

            <main className="container py-5">

                <section>

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                        <div>
                            <p className="eyebrow">
                                ESPACIO DE ADMINISTRACIÓN
                            </p>

                            <h1 className="h2">
                                Panel de BookNook
                            </h1>

                            <p className="text-secondary mb-0">
                                Sesión: {usuarioActual.nombre}
                                {' · '}
                                Rol: {usuarioActual.rol}
                            </p>
                        </div>

                    </div>

                    <div className="card">
                        <div className="card-body">

                            <h2 className="h4">
                                Productos del catálogo
                            </h2>

                            <p className="text-secondary">
                                Productos registrados en MongoDB.
                            </p>

                            {cargando && (
                                <p>Cargando productos...</p>
                            )}

                            {error && (
                                <div className="alert alert-danger">
                                    {error}
                                </div>
                            )}

                            {!cargando && !error && (
                                <div className="table-responsive">

                                    <table className="table align-middle mb-0">

                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Producto</th>
                                                <th>Precio (CLP)</th>
                                                <th>Stock</th>
                                            </tr>
                                        </thead>

                                        <tbody>

                                            {productos.map(producto => (
                                                <tr key={producto.id}>
                                                    <td>
                                                        {producto.id}
                                                    </td>

                                                    <td>
                                                        {producto.nombre}
                                                    </td>

                                                    <td>
                                                        $
                                                        {Number(producto.precio).toLocaleString('es-CL')}
                                                    </td>

                                                    <td>
                                                        {producto.stock}
                                                    </td>
                                                </tr>
                                            ))}

                                            {productos.length === 0 && (
                                                <tr>
                                                    <td colSpan="4">
                                                        No hay productos registrados.
                                                    </td>
                                                </tr>
                                            )}

                                        </tbody>

                                    </table>

                                </div>
                            )}

                        </div>
                    </div>

                </section>

            </main>
        </div>
    );
}