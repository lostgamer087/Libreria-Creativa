import { Editorial, Libro } from '../modelos/index.js';
import { badRequest, notFound } from '../utilidades/httpErrors.js';

export const listarLibros = async (_req, res) => {
  const libros = await Libro.findAll({
    include: [{ model: Editorial, as: 'editorial', attributes: ['id', 'nombre'] }],
    order: [['titulo', 'ASC']],
  });
  res.json(libros);
};

export const crearLibro = async (req, res) => {
  const { titulo, autor, categoria, precio, stock, editorial_id } = req.body;
  if (!titulo?.trim() || !autor?.trim() || !categoria?.trim() ||
      !Number.isFinite(Number(precio)) || Number(precio) < 0 ||
      !Number.isInteger(Number(stock)) || Number(stock) < 0) {
    throw badRequest('Título, autor, categoría, precio válido y stock no negativo son obligatorios.');
  }
  const libro = await Libro.create({
    titulo: titulo.trim(),
    autor: autor.trim(),
    categoria: categoria.trim(),
    precio,
    stock,
    editorial_id: editorial_id || null,
  });
  res.status(201).json(await Libro.findByPk(libro.id, {
    include: [{ model: Editorial, as: 'editorial', attributes: ['id', 'nombre'] }],
  }));
};

export const actualizarLibro = async (req, res) => {
  const libro = await Libro.findByPk(req.params.id);
  if (!libro) throw notFound('No se encontró el libro.');

  const { titulo, autor, categoria, precio, stock, editorial_id } = req.body;
  if (!titulo?.trim() || !autor?.trim() || !categoria?.trim() ||
      !Number.isFinite(Number(precio)) || Number(precio) < 0 ||
      !Number.isInteger(Number(stock)) || Number(stock) < 0) {
    throw badRequest('Título, autor, categoría, precio válido y stock no negativo son obligatorios.');
  }
  await libro.update({
    titulo: titulo.trim(),
    autor: autor.trim(),
    categoria: categoria.trim(),
    precio,
    stock,
    editorial_id: editorial_id || null,
  });
  res.json(await Libro.findByPk(libro.id, {
    include: [{ model: Editorial, as: 'editorial', attributes: ['id', 'nombre'] }],
  }));
};

export const eliminarLibro = async (req, res) => {
  const libro = await Libro.findByPk(req.params.id);
  if (!libro) throw notFound('No se encontró el libro.');
  await libro.destroy();
  res.status(204).end();
};
