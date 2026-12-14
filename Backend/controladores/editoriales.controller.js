import { col, fn } from 'sequelize';
import { Editorial, Libro } from '../modelos/index.js';
import { badRequest, notFound } from '../utilidades/httpErrors.js';

export const listarEditoriales = async (_req, res) => {
  const editoriales = await Editorial.findAll({
    attributes: {
      include: [[fn('COUNT', col('libros.id')), 'librosActivos']],
    },
    include: [{ model: Libro, as: 'libros', attributes: [], required: false }],
    group: ['Editorial.id'],
    order: [['nombre', 'ASC']],
  });
  res.json(editoriales);
};

export const crearEditorial = async (req, res) => {
  const { nombre, email, telefono, pais } = req.body;
  if (!nombre?.trim()) throw badRequest('El nombre de la editorial es obligatorio.');
  const editorial = await Editorial.create({
    nombre: nombre.trim(),
    email: email || null,
    telefono: telefono || null,
    pais: pais || null,
  });
  res.status(201).json(editorial);
};

export const actualizarEditorial = async (req, res) => {
  const editorial = await Editorial.findByPk(req.params.id);
  if (!editorial) throw notFound('No se encontró la editorial.');
  const { nombre, email, telefono, pais } = req.body;
  if (!nombre?.trim()) throw badRequest('El nombre de la editorial es obligatorio.');
  await editorial.update({
    nombre: nombre.trim(),
    email: email || null,
    telefono: telefono || null,
    pais: pais || null,
  });
  res.json(editorial);
};

export const eliminarEditorial = async (req, res) => {
  const editorial = await Editorial.findByPk(req.params.id);
  if (!editorial) throw notFound('No se encontró la editorial.');
  await editorial.destroy();
  res.status(204).end();
};
