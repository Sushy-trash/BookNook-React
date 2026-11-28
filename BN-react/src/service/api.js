
const API_URL = "http://localhost:8081/api/v1";

async function procesarRespuesta(respuesta) {
    let datos = {};

    try {
        datos = await respuesta.json();
    } catch {
        datos = {};
    }

    if (!respuesta.ok) {
        throw new Error(
            datos.detail ||
            datos.message ||
            datos.error ||
            `Error del servidor: ${respuesta.status}`
        );
    }

    return datos;
}

function obtenerHeaders(token, incluirJson = false) {
    const headers = {};

    if (incluirJson) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return headers;
}

// AUTENTICACIÓN

export async function registrarUsuario(datos) {
    const respuesta = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: obtenerHeaders(null, true),
        body: JSON.stringify(datos)
    });

    return procesarRespuesta(respuesta);
}

export async function autenticarUsuario(datos) {
    const respuesta = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: obtenerHeaders(null, true),
        body: JSON.stringify(datos)
    });

    return procesarRespuesta(respuesta);
}

// PRODUCTOS

export async function obtenerProductos(token = null) {
    const respuesta = await fetch(`${API_URL}/productos`, {
        headers: obtenerHeaders(token)
    });

    return procesarRespuesta(respuesta);
}

export async function crearProducto(producto, token) {
    const respuesta = await fetch(`${API_URL}/productos`, {
        method: "POST",
        headers: obtenerHeaders(token, true),
        body: JSON.stringify(producto)
    });

    return procesarRespuesta(respuesta);
}

export async function actualizarProducto(id, producto, token) {
    const respuesta = await fetch(`${API_URL}/productos/${id}`, {
        method: "PUT",
        headers: obtenerHeaders(token, true),
        body: JSON.stringify(producto)
    });

    return procesarRespuesta(respuesta);
}

export async function eliminarProducto(id, token) {
    const respuesta = await fetch(`${API_URL}/productos/${id}`, {
        method: "DELETE",
        headers: obtenerHeaders(token)
    });

    return procesarRespuesta(respuesta);
}

// CATEGORÍAS

export async function obtenerCategorias(token = null) {
    const respuesta = await fetch(`${API_URL}/categorias`, {
        headers: obtenerHeaders(token)
    });

    return procesarRespuesta(respuesta);
}

export async function crearCategoria(categoria, token) {
    const respuesta = await fetch(`${API_URL}/categorias`, {
        method: "POST",
        headers: obtenerHeaders(token, true),
        body: JSON.stringify(categoria)
    });

    return procesarRespuesta(respuesta);
}

export async function actualizarCategoria(id, categoria, token) {
    const respuesta = await fetch(`${API_URL}/categorias/${id}`, {
        method: "PUT",
        headers: obtenerHeaders(token, true),
        body: JSON.stringify(categoria)
    });

    return procesarRespuesta(respuesta);
}

export async function eliminarCategoria(id, token) {
    const respuesta = await fetch(`${API_URL}/categorias/${id}`, {
        method: "DELETE",
        headers: obtenerHeaders(token)
    });

    return procesarRespuesta(respuesta);
}

// USUARIOS

export async function obtenerUsuarios(token) {
    const respuesta = await fetch(`${API_URL}/usuarios`, {
        headers: obtenerHeaders(token)
    });

    return procesarRespuesta(respuesta);
}

export async function cambiarRolUsuario(id, rol, token) {
    const respuesta = await fetch(`${API_URL}/usuarios/${id}/rol`, {
        method: "PUT",
        headers: obtenerHeaders(token, true),
        body: JSON.stringify({ rol })
    });

    return procesarRespuesta(respuesta);
}
