import { useState } from 'react';
import { autenticarUsuario } from '../service/api';

export default function Login({ onLogin, onCrearCuenta }) {

    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    async function manejarEnvio(event) {
        event.preventDefault();

        setError('');
        setCargando(true);

        try {
            const sesion = await autenticarUsuario({
                correo: correo.trim().toLowerCase(),
                password
            });

            setCorreo('');
            setPassword('');

            onLogin(sesion);

        } catch (error) {
            setError(error.message || 'No se pudo iniciar sesión.');
        } finally {
            setCargando(false);
        }
    }

    return (
        <section className="container py-5">
            <div
                className="card shadow-sm mx-auto"
                style={{ maxWidth: '480px' }}
            >
                <div className="card-body p-4">

                    <h1 className="h3 mb-2">
                        Iniciar sesión
                    </h1>

                    <p className="text-secondary mb-4">
                        ¡Te damos la bienvenida a BookNook!
                    </p>

                    <form onSubmit={manejarEnvio}>

                        <div className="mb-3">
                            <label
                                htmlFor="loginCorreo"
                                className="form-label"
                            >
                                Correo electrónico
                            </label>

                            <input
                                id="loginCorreo"
                                type="email"
                                className="form-control"
                                value={correo}
                                onChange={e => setCorreo(e.target.value)}
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label
                                htmlFor="loginPassword"
                                className="form-label"
                            >
                                Contraseña
                            </label>

                            <input
                                id="loginPassword"
                                type="password"
                                className="form-control"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                            />
                        </div>

                        {error && (
                            <div className="alert alert-danger">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn btn-dark w-100"
                            disabled={cargando}
                        >
                            {cargando ? 'Ingresando...' : 'Iniciar sesión'}
                        </button>

                        <p className="text-center mt-3 mb-0">
                            ¿Todavía no tienes cuenta?{' '}

                            <button
                                type="button"
                                className="btn btn-link p-0"
                                onClick={onCrearCuenta}
                            >
                                Crear cuenta
                            </button>
                        </p>

                    </form>
                </div>
            </div>
        </section>
    );
}