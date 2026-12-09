import { useState } from 'react';
import { useToast } from '../../controllers/useAppContexts.js';

export default function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      showToast('Completa todos los campos de contacto.', 'warning');
      return;
    }
    showToast('Consulta enviada a soporte FerroCasa.');
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="container py-5">
      <div className="row g-4">
        <div className="col-lg-6">
          <span className="eyebrow">ATENCIÓN AL CLIENTE</span>
          <h1 className="h2 text-navy mb-3">Contacto y Preguntas Frecuentes</h1>

          <div className="d-flex flex-column gap-3">
            <div className="card border-0 shadow-sm p-3 bg-white">
              <h2 className="h6 text-navy fw-bold">¿Cuánto tarda el envío?</h2>
              <p className="small text-muted mb-0">
                En Quito y Guayaquil 24 horas laborables; resto del país entre 24 y 48 horas. Gratis en pedidos superiores a $50 o con retiro en tienda.
              </p>
            </div>
            <div className="card border-0 shadow-sm p-3 bg-white">
              <h2 className="h6 text-navy fw-bold">¿Cómo compro material fraccionado (por kg)?</h2>
              <p className="small text-muted mb-0">
                Los productos habilitados a granel (como <code>CON-004</code>) permiten ingresar cantidades decimales desde <code>0.25 KG</code> directamente en la ficha del producto y en el carrito.
              </p>
            </div>
            <div className="card border-0 shadow-sm p-3 bg-white">
              <h2 className="h6 text-navy fw-bold">¿Puedo retirar en tienda?</h2>
              <p className="small text-muted mb-0">
                Sí, selecciona tu sucursal en el selector superior o en la página Nosotros y se completará automáticamente en Checkout.
              </p>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm p-4 bg-white rounded-3">
            <h2 className="h5 text-navy mb-3">Envíanos un mensaje</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="contactName" className="form-label small fw-bold">
                  Nombre completo
                </label>
                <input
                  type="text"
                  id="contactName"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="contactEmail" className="form-label small fw-bold">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  id="contactEmail"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="contactMessage" className="form-label small fw-bold">
                  Mensaje o cotización
                </label>
                <textarea
                  id="contactMessage"
                  rows="4"
                  className="form-control"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-coral w-100">
                Enviar Consulta
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
