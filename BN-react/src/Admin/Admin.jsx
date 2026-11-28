
import { useEffect, useState } from 'react';
import Logo from '../component/Logo';

import {
    obtenerProductos,
    obtenerCategorias,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
    crearCategoria,
    actualizarCategoria,
    eliminarCategoria,
    obtenerUsuarios,
    cambiarRolUsuario
} from '../service/api';

import './Admin.css';

const productoInicial = {
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '',
    imagen: '',
    categoriaId: ''
};

const categoriaInicial = {
    nombre: '',
    descripcion: ''
};

export default function Admin({ usuarioActual, token, onVolver }) {

    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [usuarios, setUsuarios] = useState([]);

    const [formularioProducto, setFormularioProducto] = useState(productoInicial);
    const [formularioCategoria, setFormularioCategoria] = useState(categoriaInicial);

    const [productoEditando, setProductoEditando] = useState(null);
    const [categoriaEditando, setCategoriaEditando] = useState(null);

    const [rolesPendientes, setRolesPendientes] = useState({});
    const [guardandoRol, setGuardandoRol] = useState(null);

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    const esAdministrador = usuarioActual?.rol === 'ADMINISTRADOR';
    const esVendedor = usuarioActual?.rol === 'VENDEDOR';

    // CARGAR INFORMACIÓN

    async function cargarDatos() {
        setCargando(true);
        setError('');

        try {
            const [datosProductos, datosCategorias] = await Promise.all([
                obtenerProductos(token),
                obtenerCategorias(token)
            ]);

            setProductos(datosProductos);
            setCategorias(datosCategorias);

            if (esAdministrador) {
                const datosUsuarios = await obtenerUsuarios(token);

                setUsuarios(datosUsuarios);

                setRolesPendientes(
                    Object.fromEntries(
                        datosUsuarios.map(usuario => [
                            usuario.id,
                            usuario.rol
                        ])
                    )
                );
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        if (esAdministrador || esVendedor) {
            cargarDatos();
        }
    }, [token, esAdministrador, esVendedor]);

    // USUARIOS

    function cambiarRolPendiente(id, rol) {
        setRolesPendientes(actual => ({
            ...actual,
            [id]: rol
        }));
    }

    async function guardarRolUsuario(usuario) {
        if (!esAdministrador) return;

        if (String(usuario.id) === String(usuarioActual?.id)) {
            setError('No puedes modificar tu propio rol.');
            return;
        }

        const nuevoRol = rolesPendientes[usuario.id];

        if (!nuevoRol || nuevoRol === usuario.rol) {
            return;
        }

        const confirmar = window.confirm(
            `¿Cambiar el rol de ${usuario.nombre} a ${nuevoRol}?`
        );

        if (!confirmar) {
            setRolesPendientes(actual => ({
                ...actual,
                [usuario.id]: usuario.rol
            }));
            return;
        }

        setError('');
        setMensaje('');
        setGuardandoRol(usuario.id);

        try {
            await cambiarRolUsuario(usuario.id, nuevoRol, token);

            setMensaje(
                `Rol de ${usuario.nombre} actualizado correctamente.`
            );

            await cargarDatos();

        } catch (err) {
            setError(err.message);

            setRolesPendientes(actual => ({
                ...actual,
                [usuario.id]: usuario.rol
            }));
        } finally {
            setGuardandoRol(null);
        }
    }

    // PRODUCTOS

    function cambiarProducto(e) {
        const { name, value } = e.target;

        setFormularioProducto(actual => ({
            ...actual,
            [name]: value
        }));
    }

    function limpiarProducto() {
        setFormularioProducto(productoInicial);
        setProductoEditando(null);
    }

    function prepararEdicionProducto(producto) {
        setProductoEditando(producto.id);

        setFormularioProducto({
            nombre: producto.nombre || '',
            descripcion: producto.descripcion || '',
            precio: producto.precio ?? '',
            stock: producto.stock ?? '',
            imagen: producto.imagen || '',
            categoriaId: producto.categoriaId || ''
        });

        setMensaje('');
        setError('');

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function guardarProducto(e) {
        e.preventDefault();

        setError('');
        setMensaje('');

        if (
            !formularioProducto.nombre.trim() ||
            !formularioProducto.descripcion.trim() ||
            formularioProducto.precio === '' ||
            formularioProducto.stock === '' ||
            !formularioProducto.categoriaId
        ) {
            setError('Completa todos los campos obligatorios.');
            return;
        }

        const precio = Number(formularioProducto.precio);
        const stock = Number(formularioProducto.stock);

        if (
            !Number.isFinite(precio) ||
            precio < 0 ||
            !Number.isInteger(stock) ||
            stock < 0
        ) {
            setError('El precio y el stock deben ser valores válidos.');
            return;
        }

        const datos = {
            nombre: formularioProducto.nombre.trim(),
            descripcion: formularioProducto.descripcion.trim(),
            precio,
            stock,
            imagen: formularioProducto.imagen.trim(),
            categoriaId: formularioProducto.categoriaId
        };

        setGuardando(true);

        try {
            if (productoEditando) {
                await actualizarProducto(productoEditando, datos, token);
                setMensaje('Producto actualizado correctamente.');
            } else {
                await crearProducto(datos, token);
                setMensaje('Producto creado correctamente.');
            }

            limpiarProducto();
            await cargarDatos();

        } catch (err) {
            setError(err.message);
        } finally {
            setGuardando(false);
        }
    }

    async function manejarEliminacionProducto(producto) {
        if (!esAdministrador) return;

        if (!window.confirm(`¿Eliminar "${producto.nombre}"?`)) return;

        setError('');
        setMensaje('');

        try {
            await eliminarProducto(producto.id, token);

            setMensaje('Producto eliminado correctamente.');

            if (productoEditando === producto.id) {
                limpiarProducto();
            }

            await cargarDatos();

        } catch (err) {
            setError(err.message);
        }
    }

    // CATEGORÍAS

    function cambiarCategoria(e) {
        const { name, value } = e.target;

        setFormularioCategoria(actual => ({
            ...actual,
            [name]: value
        }));
    }

    function limpiarCategoria() {
        setFormularioCategoria(categoriaInicial);
        setCategoriaEditando(null);
    }

    function prepararEdicionCategoria(categoria) {
        setCategoriaEditando(categoria.id);

        setFormularioCategoria({
            nombre: categoria.nombre || '',
            descripcion: categoria.descripcion || ''
        });

        setMensaje('');
        setError('');

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function guardarCategoria(e) {
        e.preventDefault();

        if (!esAdministrador) return;

        setError('');
        setMensaje('');

        if (!formularioCategoria.nombre.trim()) {
            setError('El nombre de la categoría es obligatorio.');
            return;
        }

        const datos = {
            nombre: formularioCategoria.nombre.trim(),
            descripcion: formularioCategoria.descripcion.trim()
        };

        setGuardando(true);

        try {
            if (categoriaEditando) {
                await actualizarCategoria(categoriaEditando, datos, token);
                setMensaje('Categoría actualizada correctamente.');
            } else {
                await crearCategoria(datos, token);
                setMensaje('Categoría creada correctamente.');
            }

            limpiarCategoria();
            await cargarDatos();

        } catch (err) {
            setError(err.message);
        } finally {
            setGuardando(false);
        }
    }

    async function manejarEliminacionCategoria(categoria) {
        if (!esAdministrador) return;

        const tieneProductos = productos.some(
            producto => producto.categoriaId === categoria.id
        );

        if (tieneProductos) {
            setError(
                `No puedes eliminar "${categoria.nombre}" porque tiene productos asociados.`
            );
            setMensaje('');
            return;
        }

        if (!window.confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) {
            return;
        }

        setError('');
        setMensaje('');

        try {
            await eliminarCategoria(categoria.id, token);

            setMensaje('Categoría eliminada correctamente.');

            if (categoriaEditando === categoria.id) {
                limpiarCategoria();
            }

            await cargarDatos();

        } catch (err) {
            setError(err.message);
        }
    }

    // CONTROL DE ACCESO

    if (!esAdministrador && !esVendedor) {
        return (
            <main className="container py-5">
                <div className="alert alert-danger">
                    No tienes permisos para acceder a este panel.
                </div>

                <button className="btn btn-dark" onClick={onVolver}>
                    Volver
                </button>
            </main>
        );
    }

    // INTERFAZ

    return (
        <div className="admin-page">

            <header className="site-header">
                <div className="container py-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <a href="/" className="navbar-brand">
                        <Logo />
                    </a>

                    <button className="btn btn-outline-dark" onClick={onVolver}>
                        Volver al sitio
                    </button>
                </div>
            </header>

            <main className="container py-5">

                <div className="mb-4">
                    <p className="eyebrow">ESPACIO DE ADMINISTRACIÓN</p>
                    <h1 className="h2">Panel de BookNook</h1>

                    <p className="text-secondary">
                        Sesión: {usuarioActual.nombre} · Rol: {usuarioActual.rol}
                    </p>
                </div>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {mensaje && (
                    <div className="alert alert-success">
                        {mensaje}
                    </div>
                )}

                {cargando ? (
                    <p>Cargando información...</p>
                ) : (
                    <>

                        {/* ADMINISTRACIÓN DE USUARIOS */}

                        {esAdministrador && (
                            <section className="card mb-5">
                                <div className="card-body">

                                    <div className="mb-4">
                                        <h2 className="h4 mb-1">
                                            Administración de usuarios
                                        </h2>

                                        <p className="text-secondary mb-0">
                                            Gestiona las cuentas y los permisos de BookNook.
                                        </p>
                                    </div>

                                    <div className="table-responsive">
                                        <table className="table table-hover align-middle">

                                            <thead>
                                                <tr>
                                                    <th>Usuario</th>
                                                    <th>Correo</th>
                                                    <th>Teléfono</th>
                                                    <th>Rol actual</th>
                                                    <th>Nuevo rol</th>
                                                    <th>Acciones</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {usuarios.map(usuario => {
                                                    const esCuentaActual =
                                                        String(usuario.id) ===
                                                        String(usuarioActual?.id);

                                                    return (
                                                        <tr key={usuario.id}>
                                                            <td>
                                                                <strong>
                                                                    {usuario.nombre} {usuario.apellido}
                                                                </strong>
                                                            </td>

                                                            <td>{usuario.correo}</td>

                                                            <td>
                                                                {usuario.telefono || 'No registrado'}
                                                            </td>

                                                            <td>
                                                                <span className="badge bg-secondary">
                                                                    {usuario.rol}
                                                                </span>
                                                            </td>

                                                            <td>
                                                                <select
                                                                    className="form-select form-select-sm"
                                                                    value={
                                                                        rolesPendientes[usuario.id] ||
                                                                        usuario.rol
                                                                    }
                                                                    disabled={
                                                                        esCuentaActual ||
                                                                        guardandoRol === usuario.id
                                                                    }
                                                                    onChange={e =>
                                                                        cambiarRolPendiente(
                                                                            usuario.id,
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                >
                                                                    <option value="CLIENTE">
                                                                        CLIENTE
                                                                    </option>

                                                                    <option value="VENDEDOR">
                                                                        VENDEDOR
                                                                    </option>

                                                                    <option value="ADMINISTRADOR">
                                                                        ADMINISTRADOR
                                                                    </option>
                                                                </select>
                                                            </td>

                                                            <td>
                                                                {esCuentaActual ? (
                                                                    <span className="text-secondary small">
                                                                        Cuenta actual
                                                                    </span>
                                                                ) : (
                                                                    <button
                                                                        className="btn btn-sm btn-outline-primary"
                                                                        disabled={
                                                                            guardandoRol === usuario.id ||
                                                                            !rolesPendientes[usuario.id] ||
                                                                            rolesPendientes[usuario.id] === usuario.rol
                                                                        }
                                                                        onClick={() =>
                                                                            guardarRolUsuario(usuario)
                                                                        }
                                                                    >
                                                                        {guardandoRol === usuario.id
                                                                            ? 'Guardando...'
                                                                            : 'Guardar rol'}
                                                                    </button>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}

                                                {usuarios.length === 0 && (
                                                    <tr>
                                                        <td colSpan="6" className="text-center py-4">
                                                            No hay usuarios registrados.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>

                                        </table>
                                    </div>

                                    <p className="text-secondary small mb-0">
                                        Tu propia cuenta no puede modificarse desde este panel.
                                    </p>

                                </div>
                            </section>
                        )}

                        {/* ADMINISTRACIÓN DE CATEGORÍAS */}

                        <section className="card mb-5">
                            <div className="card-body">

                                <h2 className="h4 mb-4">
                                    Administración de categorías
                                </h2>

                                {esAdministrador && (
                                    <form onSubmit={guardarCategoria} className="mb-4">

                                        <h3 className="h5">
                                            {categoriaEditando
                                                ? 'Editar categoría'
                                                : 'Crear categoría'}
                                        </h3>

                                        <div className="row g-3">

                                            <div className="col-md-5">
                                                <label className="form-label">
                                                    Nombre
                                                </label>

                                                <input
                                                    className="form-control"
                                                    name="nombre"
                                                    value={formularioCategoria.nombre}
                                                    onChange={cambiarCategoria}
                                                    placeholder="Ej: Fantasía"
                                                    required
                                                />
                                            </div>

                                            <div className="col-md-7">
                                                <label className="form-label">
                                                    Descripción
                                                </label>

                                                <input
                                                    className="form-control"
                                                    name="descripcion"
                                                    value={formularioCategoria.descripcion}
                                                    onChange={cambiarCategoria}
                                                    placeholder="Descripción de la categoría"
                                                />
                                            </div>

                                        </div>

                                        <div className="d-flex gap-2 mt-3">

                                            <button
                                                type="submit"
                                                className="btn btn-dark"
                                                disabled={guardando}
                                            >
                                                {guardando
                                                    ? 'Guardando...'
                                                    : categoriaEditando
                                                        ? 'Guardar cambios'
                                                        : 'Crear categoría'}
                                            </button>

                                            {categoriaEditando && (
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    onClick={limpiarCategoria}
                                                >
                                                    Cancelar
                                                </button>
                                            )}

                                        </div>

                                    </form>
                                )}

                                <div className="table-responsive">
                                    <table className="table table-hover align-middle">

                                        <thead>
                                            <tr>
                                                <th>Nombre</th>
                                                <th>Descripción</th>
                                                <th>Productos</th>
                                                {esAdministrador && <th>Acciones</th>}
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {categorias.map(categoria => {
                                                const cantidad = productos.filter(
                                                    producto => producto.categoriaId === categoria.id
                                                ).length;

                                                return (
                                                    <tr key={categoria.id}>
                                                        <td>
                                                            <strong>{categoria.nombre}</strong>
                                                        </td>

                                                        <td>
                                                            {categoria.descripcion || 'Sin descripción'}
                                                        </td>

                                                        <td>{cantidad}</td>

                                                        {esAdministrador && (
                                                            <td>
                                                                <div className="d-flex gap-2">

                                                                    <button
                                                                        className="btn btn-sm btn-outline-primary"
                                                                        onClick={() => prepararEdicionCategoria(categoria)}
                                                                    >
                                                                        Editar
                                                                    </button>

                                                                    <button
                                                                        className="btn btn-sm btn-outline-danger"
                                                                        onClick={() => manejarEliminacionCategoria(categoria)}
                                                                    >
                                                                        Eliminar
                                                                    </button>

                                                                </div>
                                                            </td>
                                                        )}
                                                    </tr>
                                                );
                                            })}

                                            {categorias.length === 0 && (
                                                <tr>
                                                    <td
                                                        colSpan={esAdministrador ? 4 : 3}
                                                        className="text-center py-4"
                                                    >
                                                        No hay categorías registradas.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>

                                    </table>
                                </div>

                            </div>
                        </section>

                        {/* ADMINISTRACIÓN DE PRODUCTOS */}

                        <section className="card mb-5">
                            <div className="card-body">

                                <h2 className="h4 mb-4">
                                    Administración de productos
                                </h2>

                                <form onSubmit={guardarProducto}>

                                    <h3 className="h5">
                                        {productoEditando
                                            ? 'Editar producto'
                                            : 'Agregar producto'}
                                    </h3>

                                    <div className="row g-3">

                                        <div className="col-md-6">
                                            <label className="form-label">Nombre</label>
                                            <input
                                                className="form-control"
                                                name="nombre"
                                                value={formularioProducto.nombre}
                                                onChange={cambiarProducto}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label">Categoría</label>
                                            <select
                                                className="form-select"
                                                name="categoriaId"
                                                value={formularioProducto.categoriaId}
                                                onChange={cambiarProducto}
                                                required
                                            >
                                                <option value="">
                                                    Seleccionar categoría
                                                </option>

                                                {categorias.map(categoria => (
                                                    <option
                                                        key={categoria.id}
                                                        value={categoria.id}
                                                    >
                                                        {categoria.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-12">
                                            <label className="form-label">Descripción</label>
                                            <textarea
                                                className="form-control"
                                                name="descripcion"
                                                rows="3"
                                                value={formularioProducto.descripcion}
                                                onChange={cambiarProducto}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-4">
                                            <label className="form-label">Precio (CLP)</label>
                                            <input
                                                className="form-control"
                                                type="number"
                                                min="0"
                                                step="1"
                                                name="precio"
                                                value={formularioProducto.precio}
                                                onChange={cambiarProducto}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-4">
                                            <label className="form-label">Stock</label>
                                            <input
                                                className="form-control"
                                                type="number"
                                                min="0"
                                                step="1"
                                                name="stock"
                                                value={formularioProducto.stock}
                                                onChange={cambiarProducto}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-4">
                                            <label className="form-label">URL de imagen</label>
                                            <input
                                                className="form-control"
                                                name="imagen"
                                                value={formularioProducto.imagen}
                                                onChange={cambiarProducto}
                                            />
                                        </div>

                                    </div>

                                    <div className="d-flex gap-2 mt-4">

                                        <button
                                            type="submit"
                                            className="btn btn-dark"
                                            disabled={guardando}
                                        >
                                            {guardando
                                                ? 'Guardando...'
                                                : productoEditando
                                                    ? 'Guardar cambios'
                                                    : 'Crear producto'}
                                        </button>

                                        {productoEditando && (
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary"
                                                onClick={limpiarProducto}
                                            >
                                                Cancelar edición
                                            </button>
                                        )}

                                    </div>

                                </form>

                            </div>
                        </section>

                        {/* TABLA DE PRODUCTOS */}

                        <section className="card">
                            <div className="card-body">

                                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                                    <div>
                                        <h2 className="h4 mb-1">
                                            Productos del catálogo
                                        </h2>
                                        <p className="text-secondary mb-0">
                                            Registros almacenados en MongoDB.
                                        </p>
                                    </div>

                                    <button
                                        className="btn btn-outline-dark"
                                        onClick={cargarDatos}
                                        disabled={cargando}
                                    >
                                        Actualizar lista
                                    </button>
                                </div>

                                <div className="table-responsive">
                                    <table className="table table-hover align-middle">

                                        <thead>
                                            <tr>
                                                <th>Producto</th>
                                                <th>Precio</th>
                                                <th>Stock</th>
                                                <th>Categoría</th>
                                                <th>Acciones</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {productos.map(producto => (
                                                <tr key={producto.id}>
                                                    <td>
                                                        <strong>{producto.nombre}</strong>
                                                        <div className="small text-secondary">
                                                            {producto.id}
                                                        </div>
                                                    </td>

                                                    <td>
                                                        ${Number(producto.precio).toLocaleString('es-CL')}
                                                    </td>

                                                    <td>{producto.stock}</td>

                                                    <td>
                                                        {categorias.find(
                                                            categoria => categoria.id === producto.categoriaId
                                                        )?.nombre || 'Sin categoría'}
                                                    </td>

                                                    <td>
                                                        <div className="d-flex gap-2">
                                                            <button
                                                                className="btn btn-sm btn-outline-primary"
                                                                onClick={() => prepararEdicionProducto(producto)}
                                                            >
                                                                Editar
                                                            </button>

                                                            {esAdministrador && (
                                                                <button
                                                                    className="btn btn-sm btn-outline-danger"
                                                                    onClick={() => manejarEliminacionProducto(producto)}
                                                                >
                                                                    Eliminar
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}

                                            {productos.length === 0 && (
                                                <tr>
                                                    <td colSpan="5" className="text-center py-4">
                                                        No hay productos registrados.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>

                                    </table>
                                </div>

                            </div>
                        </section>

                    </>
                )}

            </main>
        </div>
    );
}
