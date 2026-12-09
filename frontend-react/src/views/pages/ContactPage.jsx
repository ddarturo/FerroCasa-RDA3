import { useState } from 'react';
import { SecurityModel } from '../../models/security.model.js';
import { useToast } from '../../controllers/useAppContexts.js';

export default function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [sentTickets, setSentTickets] = useState([]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = SecurityModel.sanitizeText(name, 100);
    const cleanEmail = SecurityModel.sanitizeText(email, 120);
    const cleanMsg = SecurityModel.sanitizeText(message, 600);

    const nextErrs = {};
    if (cleanName.length < 3) nextErrs.name = 'Ingresa tu nombre completo (mínimo 3 caracteres).';
    if (!SecurityModel.validateEmail(cleanEmail)) nextErrs.email = 'Ingresa un correo electrónico válido.';
    if (cleanMsg.length < 10) nextErrs.message = 'Describe tu consulta o cotización (mínimo 10 caracteres).';

    setErrors(nextErrs);
    if (Object.keys(nextErrs).length > 0) {
      showToast('Revisa los campos marcados en el formulario.', 'warning');
      return;
    }

    const folio = `FC-SUP-${Date.now().toString().slice(-5)}`;
    setSentTickets((prev) => [{ folio, name: cleanName, email: cleanEmail, message: cleanMsg }, ...prev]);
    showToast(`Consulta registrada con folio ${folio}.`);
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
                Los productos habilitados a granel (como <code>CON-004</code>) permiten ingresar cantidades decimales desde <code>0.25 KG</code> y elegir presentación directamente en la tienda.
              </p>
            </div>
            <div className="card border-0 shadow-sm p-3 bg-white">
              <h2 className="h6 text-navy fw-bold">¿Puedo retirar en tienda?</h2>
              <p className="small text-muted mb-0">
                Sí, selecciona tu sucursal en el selector superior o en la página Nosotros y se completará automáticamente en Checkout.
              </p>
            </div>
          </div>

          {sentTickets.length > 0 && (
            <div className="card border-0 shadow-sm p-3 bg-white mt-3" role="status">
              <h2 className="h6 text-navy fw-bold mb-2">
                <i className="bi bi-check-circle-fill text-success me-2" aria-hidden="true" />
                Consultas enviadas en esta sesión
              </h2>
              {sentTickets.map((t) => (
                <div key={t.folio} className="small border-top pt-2 mt-2">
                  <strong>{t.folio}</strong> · {t.name} ({t.email})
                  <div className="text-muted text-truncate">{t.message}</div>
                </div>
              ))}
              <small className="text-muted mt-2 d-block">
                Canal directo de soporte: <strong>soporte@ferrocasa.com.ec</strong> · Tel: (02) 299-8800.
              </small>
            </div>
          )}
        </div>

        <div className="col-lg-6">
          <div className="card border-0 shadow-sm p-4 bg-white rounded-3">
            <h2 className="h5 text-navy mb-3">Envíanos un mensaje</h2>
            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="contactName" className="form-label small fw-bold">
                  Nombre completo *
                </label>
                <input
                  type="text"
                  id="contactName"
                  className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>
              <div className="mb-3">
                <label htmlFor="contactEmail" className="form-label small fw-bold">
                  Correo electrónico *
                </label>
                <input
                  type="email"
                  id="contactEmail"
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
              </div>
              <div className="mb-3">
                <label htmlFor="contactMessage" className="form-label small fw-bold">
                  Mensaje o cotización *
                </label>
                <textarea
                  id="contactMessage"
                  rows="4"
                  className={`form-control ${errors.message ? 'is-invalid' : ''}`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                {errors.message && <div className="invalid-feedback">{errors.message}</div>}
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
