import { useEffect, useState } from 'react';

import './App.css';

import Header from './component/Header';
import Inicio from './component/Inicio';
import Catalogo from './component/Catalogo';
import Nosotros from './component/Nosotros';
import Contacto from './component/Contacto';
import Blog from './Blog/Blog';
import BlogArticulo from './Blog/BlogArticulo';
import Footer from './component/Footer';
import Login from './component/Login';
import CreacionUsuario from './component/CreacionUsuario';
import Carrito from './component/Carrito';
import Admin from './Admin/Admin';

function obtenerUsuarioGuardado() {
    try {
        const usuario = localStorage.getItem('booknookUsuarioActual');
        return usuario ? JSON.parse(usuario) : null;
    } catch {
        return null;
    }
}

function App() {

    const [vistaUsuario, setVistaUsuario] = useState('inicio');

    const [mostrarCarrito, setMostrarCarrito] = useState(false);

    const [articuloSeleccionado, setArticuloSeleccionado] = useState(null);

    const [vistaBlog, setVistaBlog] = useState(false);

    const [carrito, setCarrito] = useState(() => {
        try {
            const guardado = localStorage.getItem('booknookCarrito');
            return guardado ? JSON.parse(guardado) : [];
        } catch {
            return [];
        }
    });

    const [usuarioActual, setUsuarioActual] = useState(obtenerUsuarioGuardado);

    const [token, setToken] = useState(
        () => localStorage.getItem('booknookToken')
    );

    useEffect(() => {
        localStorage.setItem(
            'booknookCarrito',
            JSON.stringify(carrito)
        );
    }, [carrito]);

    function iniciarSesion(sesion) {

        localStorage.setItem('booknookToken', sesion.token);

        const usuario = {
            id: sesion.id,
            nombre: sesion.nombre,
            correo: sesion.correo,
            rol: sesion.rol
        };

        localStorage.setItem(
            'booknookUsuarioActual',
            JSON.stringify(usuario)
        );

        setToken(sesion.token);
        setUsuarioActual(usuario);

        setVistaUsuario('inicio');
        setMostrarCarrito(false);
    }

    function cerrarSesion() {

        localStorage.removeItem('booknookToken');
        localStorage.removeItem('booknookUsuarioActual');

        setToken(null);
        setUsuarioActual(null);

        setVistaUsuario('inicio');
        setMostrarCarrito(false);
    }

    function abrirLogin() {
        setVistaUsuario('login');
        setMostrarCarrito(false);
    }

    function abrirRegistro() {
        setVistaUsuario('registro');
    }

    function abrirPanel() {
        if (
            usuarioActual?.rol === 'ADMINISTRADOR' ||
            usuarioActual?.rol === 'VENDEDOR'
        ) {
            setVistaUsuario('admin');
            setMostrarCarrito(false);
        }
    }

    function volverInicio() {
        setVistaUsuario('inicio');
        setVistaBlog(false);
        setArticuloSeleccionado(null);
        setMostrarCarrito(false);
    }

    function agregarAlCarrito(producto) {

        setCarrito(carritoActual => {

            const productoExiste = carritoActual.find(
                item => item.id === producto.id
            );

            if (productoExiste) {
                return carritoActual.map(item =>
                    item.id === producto.id
                        ? { ...item, cantidad: item.cantidad + 1 }
                        : item
                );
            }

            return [
                ...carritoActual,
                { ...producto, cantidad: 1 }
            ];
        });
    }

    function aumentarCantidad(id) {
        setCarrito(carritoActual =>
            carritoActual.map(producto =>
                producto.id === id
                    ? { ...producto, cantidad: producto.cantidad + 1 }
                    : producto
            )
        );
    }

    function disminuirCantidad(id) {
        setCarrito(carritoActual =>
            carritoActual
                .map(producto =>
                    producto.id === id
                        ? { ...producto, cantidad: producto.cantidad - 1 }
                        : producto
                )
                .filter(producto => producto.cantidad > 0)
        );
    }

    function eliminarProducto(id) {
        setCarrito(carritoActual =>
            carritoActual.filter(producto => producto.id !== id)
        );
    }

    return (
        <>
            <Header
                onLoginClick={abrirLogin}
                onInicioClick={volverInicio}
                onAdminClick={abrirPanel}
                usuarioActual={usuarioActual}
                onLogout={cerrarSesion}
                onCarritoClick={() => {
                    setVistaUsuario('inicio');
                    setMostrarCarrito(true);
                }}
                cantidadCarrito={carrito.reduce(
                    (total, producto) => total + producto.cantidad,
                    0
                )}
            />

            {vistaUsuario === 'login' ? (

                <Login
                    onLogin={iniciarSesion}
                    onCrearCuenta={abrirRegistro}
                />

            ) : vistaUsuario === 'registro' ? (

                <CreacionUsuario
                    onVolverLogin={abrirLogin}
                    onRegistroExitoso={iniciarSesion}
                />

            ) : vistaUsuario === 'admin' ? (

                <Admin
                    usuarioActual={usuarioActual}
                    token={token}
                    onVolver={volverInicio}
                />

            ) : mostrarCarrito ? (

                <Carrito
                    carrito={carrito}
                    onAumentarCantidad={aumentarCantidad}
                    onDisminuirCantidad={disminuirCantidad}
                    onEliminarProducto={eliminarProducto}
                    onVolverCatalogo={() => setMostrarCarrito(false)}
                />

            ) : articuloSeleccionado !== null ? (

                <BlogArticulo
                    articuloId={articuloSeleccionado}
                    onVolverBlog={() => setArticuloSeleccionado(null)}
                    onSeleccionarArticulo={setArticuloSeleccionado}
                />

            ) : vistaBlog ? (

                <Blog
                    onSeleccionarArticulo={setArticuloSeleccionado}
                />

            ) : (

                <main>
                    <Inicio
                        onAbrirBlog={() => setVistaBlog(true)}
                    />

                    <Catalogo
                        onAgregarAlCarrito={agregarAlCarrito}
                    />

                    <Nosotros />

                    <Contacto />
                </main>

            )}

            <Footer />
        </>
    );
}

export default App;