
const API_URL = "http://localhost:8081/api/v1";

export async function obtenerProductos() {
    const respuesta = await fetch(`${API_URL}/productos`);

    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener los productos.");
    }

    return respuesta.json();
}

export async function obtenerCategorias() {
    const respuesta = await fetch(`${API_URL}/categorias`);

    if (!respuesta.ok) {
        throw new Error("No se pudieron obtener las categorías.");
    }

    return respuesta.json();
}
