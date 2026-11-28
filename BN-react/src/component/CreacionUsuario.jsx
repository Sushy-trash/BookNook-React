import { useState } from 'react';
import { registrarUsuario } from '../service/api';

const formularioInicial = {
    nombre: '',
    apellido: '',
    correo: '',
    telefono: '',
    direccion: '',
    password: '',
    confirmarPassword: ''
};

export default function CreacionUsuario({
    onVolverLogin,
    onRegistroExitoso
}) {

    const [formulario, setFormulario] = useState(formularioInicial);
    const [errores, setErrores] = useState({});
    const [cargando, setCargando] = useState(false);

    function manejarCambio(event) {
        const { name, value } = event.target;

        setFormulario(actual => ({
            ...actual,
            [name]: value
        }));
    }

    function validarCorreo(correo) {
        const expresion =
            /^[^\s@]+@(duocuc\.cl|profesor\.duoc\.cl|gmail\.com)$/i;

        return expresion.test(correo);
    }

    async function manejarEnvio(event) {
        event.preventDefault();

        const nuevosErrores = {};

        const nombre = formulario.nombre.trim();
        const apellido = formulario.apellido.trim();
        const correo = formulario.correo.trim().toLowerCase();
        const telefono = formulario.telefono.trim();
        const direccion = formulario.direccion.trim();
        const password = formulario.password;
        const confirmarPassword = formulario.confirmarPassword;

        if (!nombre) {
            nuevosErrores.nombre = 'El nombre es obligatorio.';
        }

        if (!apellido) {
            nuevosErrores.apellido = 'El apellido es obligatorio.';
        }

        if (!correo) {
            nuevosErrores.correo = 'El correo es obligatorio.';
        } else if (!validarCorreo(correo)) {
            nuevosErrores.correo =
                'Utiliza un correo @duocuc.cl, @profesor.duoc.cl o @gmail.com.';
        }

        if (!telefono) {
            nuevosErrores.telefono = 'El teléfono es obligatorio.';
        }

        if (!direccion) {
            nuevosErrores.direccion = 'La dirección es obligatoria.';
        }

        if (password.length < 8 || password.length > 10) {
            nuevosErrores.password =
                'La contraseña debe tener entre 8 y 10 caracteres.';
        }

        if (!confirmarPassword) {
            nuevosErrores.confirmarPassword =
                'Debes confirmar la contraseña.';
        } else if (confirmarPassword !== password) {
            nuevosErrores.confirmarPassword =
                'Las contraseñas no coinciden.';
        }

        setErrores(nuevosErrores);

        if (Object.keys(nuevosErrores).length > 0) {
            return;
        }

        setCargando(true);

        try {
            const sesion = await registrarUsuario({
                nombre,
                apellido,
                correo,
                telefono,
                direccion,
                password
            });

            setFormulario(formularioInicial);
            setErrores({});

            // El backend devuelve el token al registrar.
            onRegistroExitoso(sesion);

        } catch (error) {
            setErrores({
                general: error.message || 'No se pudo crear la cuenta.'
            });
        } finally {
            setCargando(false);
        }
    }

    const campos = [
        { nombre: 'nombre', etiqueta: 'Nombre', tipo: 'text' },
        { nombre: 'apellido', etiqueta: 'Apellido', tipo: 'text' },
        { nombre: 'correo', etiqueta: 'Correo electrónico', tipo: 'email' },
        { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
        { nombre: 'direccion', etiqueta: 'Dirección', tipo: 'text' }
    ];

    return (
        <section className="container py-5">
            <div
                className="card shadow-sm mx-auto"
                style={{ maxWidth: '600px' }}
            >
                <div className="card-body p-4">

                    <h1 className="h3 mb-2">
                        Crear cuenta
                    </h1>

                    <p className="text-secondary mb-4">
                        Regístrate en BookNook para disfrutar de nuestra librería.
                    </p>

                    <form onSubmit={manejarEnvio} noValidate>

                        {campos.map(campo => (
                            <div className="mb-3" key={campo.nombre}>
                                <label
                                    htmlFor={campo.nombre}
                                    className="form-label"
                                >
                                    {campo.etiqueta}
                                </label>

                                <input
                                    id={campo.nombre}
                                    name={campo.nombre}
                                    type={campo.tipo}
                                    className="form-control"
                                    value={formulario[campo.nombre]}
                                    onChange={manejarCambio}
                                    required
                                />

                                {errores[campo.nombre] && (
                                    <div className="text-danger small mt-1">
                                        {errores[campo.nombre]}
                                    </div>
                                )}
                            </div>
                        ))}

                        <div className="mb-3">
                            <label
                                htmlFor="password"
                                className="form-label"
                            >
                                Contraseña
                            </label>

                            <input
                                id="password"
                                name="password"
                                type="password"
                                className="form-control"
                                value={formulario.password}
                                onChange={manejarCambio}
                                minLength={8}
                                maxLength={10}
                                autoComplete="new-password"
                                required
                            />

                            {errores.password && (
                                <div className="text-danger small mt-1">
                                    {errores.password}
                                </div>
                            )}
                        </div>

                        <div className="mb-4">
                            <label
                                htmlFor="confirmarPassword"
                                className="form-label"
                            >
                                Confirmar contraseña
                            </label>

                            <input
                                id="confirmarPassword"
                                name="confirmarPassword"
                                type="password"
                                className="form-control"
                                value={formulario.confirmarPassword}
                                onChange={manejarCambio}
                                autoComplete="new-password"
                                required
                            />

                            {errores.confirmarPassword && (
                                <div className="text-danger small mt-1">
                                    {errores.confirmarPassword}
                                </div>
                            )}
                        </div>

                        {errores.general && (
                            <div className="alert alert-danger">
                                {errores.general}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-dark w-100"
                            disabled={cargando}
                        >
                            {cargando ? 'Creando cuenta...' : 'Crear cuenta'}
                        </button>

                        <p className="text-center mt-3 mb-0">
                            ¿Ya tienes cuenta?{' '}

                            <button
                                type="button"
                                className="btn btn-link p-0"
                                onClick={onVolverLogin}
                            >
                                Inicia sesión
                            </button>
                        </p>

                    </form>
                </div>
            </div>
        </section>
    );
}