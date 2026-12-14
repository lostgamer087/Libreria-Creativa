import PDFDocument from 'pdfkit';

const formatMoney = (amount) => `Bs. ${Number(amount).toFixed(2)}`;

const drawTableHeader = (doc) => {
  const y = doc.y;
  doc.rect(48, y, 499, 24).fill('#e8edf2');
  doc.fillColor('#243447').font('Helvetica-Bold').fontSize(9);
  doc.text('Artículo', 54, y + 7, { width: 238 });
  doc.text('Cant.', 302, y + 7, { width: 38, align: 'right' });
  doc.text('Precio', 350, y + 7, { width: 88, align: 'right' });
  doc.text('Importe', 450, y + 7, { width: 90, align: 'right' });
  doc.y = y + 31;
};

export function createInvoicePdf(venta) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margins: { top: 48, bottom: 56, left: 48, right: 48 } });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fillColor('#243447').font('Helvetica-Bold').fontSize(21).text('Librería Creativa');
    doc.moveDown(0.25);
    doc.fillColor('#526477').font('Helvetica').fontSize(10)
      .text('COMPROBANTE DE VENTA - NO FISCAL');
    doc.moveDown(1.2);

    doc.fillColor('#111827').font('Helvetica-Bold').fontSize(12)
      .text(`Venta #${venta.id}`);
    doc.font('Helvetica').fontSize(10)
      .text(`Fecha: ${new Date(venta.fecha).toLocaleString('es-BO')}`);
    doc.moveDown(0.8);

    doc.font('Helvetica-Bold').text('Comprador');
    doc.font('Helvetica').text(venta.nombre_cliente || 'Venta anónima');
    if (venta.ci_cliente) doc.text(`CI: ${venta.ci_cliente}`);
    doc.moveDown(1);

    drawTableHeader(doc);
    for (const detalle of venta.detalles) {
      const titulo = detalle.libro?.titulo || `Libro ${detalle.libro_id}`;
      const tituloHeight = doc.heightOfString(titulo, { width: 238 });
      const rowHeight = Math.max(24, tituloHeight + 10);
      const pageBottom = doc.page.height - doc.page.margins.bottom - 80;

      if (doc.y + rowHeight > pageBottom) {
        doc.addPage();
        drawTableHeader(doc);
      }

      const y = doc.y;
      const precio = Number(detalle.precio_unitario);
      const cantidad = Number(detalle.cantidad);
      doc.fillColor('#111827').font('Helvetica').fontSize(9);
      doc.text(titulo, 54, y, { width: 238 });
      doc.text(String(cantidad), 302, y, { width: 38, align: 'right' });
      doc.text(formatMoney(precio), 350, y, { width: 88, align: 'right' });
      doc.text(formatMoney(precio * cantidad), 450, y, { width: 90, align: 'right' });
      doc.moveTo(48, y + rowHeight).lineTo(547, y + rowHeight).strokeColor('#d8dee6').stroke();
      doc.y = y + rowHeight + 6;
    }

    doc.moveDown(0.5);
    doc.fillColor('#111827').font('Helvetica-Bold').fontSize(13)
      .text(`TOTAL: ${formatMoney(venta.total)}`, { align: 'right' });
    doc.moveDown(1.5);
    doc.fillColor('#526477').font('Helvetica').fontSize(8)
      .text('Comprobante interno de compra. No válido como factura fiscal.');

    doc.end();
  });
}
