
import { useEffect, useState } from "react";
import { obtenerProductos, obtenerCategorias } from "../services/api";
import "./Catalogo.css";
import "./Producto.css";
import Producto from "./Producto";

// Cargar las imágenes locales del proyecto
const imagenesLocales = import.meta.glob(
    "../assets/*",
    {
        eager: true,
        query: "?url",
        import: "default"
    }
);

function resolverImagen(ruta) {
    if (!ruta) return "";

    // Si en el futuro recibimos una URL pública, la usamos directamente
    if (ruta.startsWith("http://") || ruta.startsWith("https://")) {
        return ruta;
    }

    const nombreArchivo = ruta.split("/").pop();

    const entrada = Object.entries(imagenesLocales).find(
        ([archivo]) => archivo.split("/").pop() === nombreArchivo
    );

    return entrada ? entrada[1] : "";
}

export default function Catalogo({ onAgregarAlCarrito }) {
    const [productos, setProductos] = useState([]);
    const [productoSeleccionado, setProductoSeleccionado] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function cargarCatalogo() {
            try {
                setCargando(true);
                setError("");

                const [productosAPI, categoriasAPI] = await Promise.all([
                    obtenerProductos(),
                    obtenerCategorias()
                ]);

                const categoriasPorId = Object.fromEntries(
                    categoriasAPI.map(categoria => [
                        categoria.id,
                        categoria.nombre
                    ])
                );

                const productosAdaptados = productosAPI.map(producto => ({
                    ...producto,
                    categoria:
                        categoriasPorId[producto.categoriaId] ??
                        "Sin categoría",
                    imagen: resolverImagen(producto.imagen)
                }));

                setProductos(productosAdaptados);
            } catch (error) {
                console.error("Error al cargar el catálogo:", error);
                setError(
                    "No fue posible cargar el catálogo. Comprueba que el backend esté funcionando."
                );
            } finally {
                setCargando(false);
            }
        }

        cargarCatalogo();
    }, []);

    return (
        <section id="catalogo" className="catalogo">
            <div className="container">
                <h2>Explora nuestro catálogo</h2>
                <p>Encuentra tu próxima historia favorita.</p>

                {cargando && (
                    <p className="text-center">
                        Cargando catálogo...
                    </p>
                )}

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                {!cargando && !error && productos.length === 0 && (
                    <p>No hay productos disponibles.</p>
                )}

                <div className="row g-4">
                    {productos.map(producto => (
                        <div
                            className="col-12 col-sm-6 col-lg-4"
                            key={producto.id}
                        >
                            <Producto
                                producto={producto}
                                onVerDetalles={() =>
                                    setProductoSeleccionado(producto)
                                }
                            />
                        </div>
                    ))}
                </div>
            </div>

            {productoSeleccionado && (
                <div
                    className="modal-fondo"
                    onClick={() => setProductoSeleccionado(null)}
                >
                    <div
                        className="modal-detalle"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="modal-titulo"
                        onClick={e => e.stopPropagation()}
                    >
                        <button
                            className="modal-cerrar"
                            type="button"
                            aria-label="Cerrar detalles"
                            onClick={() => setProductoSeleccionado(null)}
                        >
                            &times;
                        </button>

                        <div className="modal-contenido">
                            {productoSeleccionado.imagen && (
                                <img
                                    src={productoSeleccionado.imagen}
                                    alt={productoSeleccionado.nombre}
                                    className="modal-imagen"
                                />
                            )}

                            <div className="modal-informacion">
                                <p className="producto-categoria">
                                    {productoSeleccionado.categoria}
                                </p>

                                <h2 id="modal-titulo">
                                    {productoSeleccionado.nombre}
                                </h2>

                                <p className="modal-descripcion">
                                    {productoSeleccionado.descripcion}
                                </p>

                                <p className="producto-precio">
                                    ${Number(
                                        productoSeleccionado.precio
                                    ).toLocaleString("es-CL")}
                                </p>

                                <button
                                    className="producto-boton"
                                    type="button"
                                    onClick={() =>
                                        onAgregarAlCarrito(productoSeleccionado)
                                    }
                                >
                                    Agregar al carrito
                                </button>

                                <button
                                    className="producto-boton"
                                    type="button"
                                    onClick={() => setProductoSeleccionado(null)}
                                >
                                    Volver al catálogo
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
