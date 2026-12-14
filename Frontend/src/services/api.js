const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export async function apiRequest(path, options = {}) {
  const headers = { ...options.headers };
  if (options.body) headers['Content-Type'] = 'application/json';

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `La solicitud falló (${response.status}).`);
  }
  return data;
}

export async function downloadInvoice(saleId) {
  const response = await fetch(`${API_BASE_URL}/ventas/${saleId}/comprobante`);
  if (!response.ok) {
    let message = `No se pudo descargar el comprobante (${response.status}).`;
    try {
      const data = await response.json();
      if (data.error) message = data.error;
    } catch {
      // Conserva el mensaje HTTP cuando la respuesta de error no es JSON.
    }
    throw new Error(message);
  }

  const pdf = await response.blob();
  if (pdf.size === 0) throw new Error('El comprobante PDF está vacío.');

  const url = URL.createObjectURL(pdf);
  const link = document.createElement('a');
  link.href = url;
  link.download = `comprobante-venta-${saleId}.pdf`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
