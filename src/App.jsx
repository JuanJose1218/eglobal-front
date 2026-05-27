import React, { useState } from 'react';
import CryptoJS from 'crypto-js';

const SECRET_KEY_STRING = "mi_clave_secreta_super_segura_32";
const IV_STRING = "vector_init_16_b";

export default function App() {
  const [vista, setVista] = useState('login');
  const [loginForm, setLoginForm] = useState({ usuario: '', password: '' });
  const [operacionForm, setOperacionForm] = useState({
    operacion: '',
    importe: '',
    cliente: '',
    secreto: ''
  });
  const [notificacion, setNotificacion] = useState({ mostrar: false, mensaje: '', tipo: '' });

  const mostrarAlerta = (mensaje, tipo = 'success') => {
    setNotificacion({ mostrar: true, mensaje, tipo });
    setTimeout(() => setNotificacion({ mostrar: false, mensaje: '', tipo: '' }), 5000);
  };

  const encryptAES256 = (plainText) => {
    const key = CryptoJS.enc.Utf8.parse(SECRET_KEY_STRING);
    const iv = CryptoJS.enc.Utf8.parse(IV_STRING);
    const encrypted = CryptoJS.AES.encrypt(plainText, key, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    return encrypted.toString();
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (loginForm.usuario && loginForm.password) {
      const payload = {
        user: loginForm.usuario,
        password: loginForm.password
      };
      try {
        const response = await fetch('http://localhost:8080/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (response.ok) {
          mostrarAlerta("¡Inicio de sesión exitoso!");
          setVista('registro');
        } else {
          mostrarAlerta(`Credenciales inválidas`, "error");
        }
      } catch (error) {
        mostrarAlerta(`Error de conexión: ¿Prendiste tu API de Spring Boot?`, "error");
      }

    } else {
      mostrarAlerta("Por favor, llena todos los campos.", "error");
    }
  };

  const handleOperacionSubmit = async (e) => {
    e.preventDefault();

    // Cifrado AES-256
    const secretoCifrado = encryptAES256(operacionForm.secreto);

    const payload = {
      importe: parseFloat(operacionForm.importe),
      cliente: operacionForm.cliente,
      operacion: operacionForm.operacion,
      secreto: secretoCifrado
    };

    try {
      const response = await fetch('http://localhost:8080/transaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        mostrarAlerta(`Éxito API: ID ${data.id || 'N/A'} - Estatus: ${data.status || 'CREATED'}`);
        setOperacionForm({ operacion: '', importe: '', cliente: '', secreto: '' });
      } else {
        mostrarAlerta(`Error del API: Código ${response.status}`, "error");
      }
    } catch (error) {
      mostrarAlerta(`Error de conexión: ¿Prendiste tu API de Spring Boot?`, "error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center p-4 relative font-sans">

      {notificacion.mostrar && (
        <div className={`fixed top-4 right-4 p-4 rounded-md shadow-lg text-white transition-all duration-300 z-50 ${notificacion.tipo === 'error' ? 'bg-red-600' : 'bg-green-600'
          }`}>
          <p className="font-medium">{notificacion.mensaje}</p>
        </div>
      )}

      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">

        {vista === 'login' && (
          <div className="min-h-screen bg-gray-100 flex flex-col justify-center items-center px-4">
            <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">

              <form onSubmit={handleLoginSubmit} className="space-y-6">
                <h2 className="text-2xl font-bold text-center text-gray-800">
                  Login
                </h2>


                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Usuario
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm"
                    value={loginForm.usuario}
                    onChange={(e) => setLoginForm({ ...loginForm, usuario: e.target.value })}
                    placeholder="Usuario"
                  />
                </div>


                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="••••••••"
                  />
                </div>


                <button
                  type="submit"
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-semibold transition-colors mt-2 shadow-sm">
                  Ingresar
                </button>
              </form>

            </div>
          </div>
        )}

        {vista === 'registro' && (
          <form onSubmit={handleOperacionSubmit} className="space-y-4">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-xl font-bold text-gray-800">Registrar Operación</h2>
              <button
                type="button"
                onClick={() => setVista('login')}
                className="text-xs text-gray-500 hover:underline">
                Cerrar Sesión
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Operación</label>
              <input
                type="text"
                required
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
                value={operacionForm.operacion}
                onChange={(e) => setOperacionForm({ ...operacionForm, operacion: e.target.value })}
                placeholder="Ej. VENTA"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Importe</label>
              <input
                type="number"
                step="0.01"
                required
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
                value={operacionForm.importe}
                onChange={(e) => setOperacionForm({ ...operacionForm, importe: e.target.value })}
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Cliente</label>
              <input
                type="text"
                required
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
                value={operacionForm.cliente}
                onChange={(e) => setOperacionForm({ ...operacionForm, cliente: e.target.value })}
                placeholder="Nombre"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Secreto</label>
              <input
                type="password"
                required
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm"
                value={operacionForm.secreto}
                onChange={(e) => setOperacionForm({ ...operacionForm, secreto: e.target.value })}
                placeholder="Dato sensible"
              />
            </div>

            <button type="submit" className="w-full bg-green-600 text-white p-2 rounded-md hover:bg-green-700 font-medium transition mt-4">
              Registro Transacción
            </button>
          </form>
        )}

      </div>
    </div>
  );
}