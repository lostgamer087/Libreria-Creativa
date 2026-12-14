import { useEffect, useMemo, useState } from "react";
import { FaPlus, FaSearch, FaEdit, FaTrash, FaBookOpen } from "react-icons/fa";
import { apiRequest } from "../services/api";

const blankForm = { titulo: "", autor: "", categoria: "", precio: "", stock: "", editorial_id: "" };

const Catalogo = () => {
    const [libros, setLibros] = useState([]);
    const [editoriales, setEditoriales] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [categoria, setCategoria] = useState("");
    const [modalAbierto, setModalAbierto] = useState(false);
    const [libroActual, setLibroActual] = useState(null);
    const [formData, setFormData] = useState(blankForm);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;
        Promise.all([apiRequest("/libros"), apiRequest("/editoriales")])
            .then(([librosData, editorialesData]) => {
                if (!activo) return;
                setLibros(librosData);
                setEditoriales(editorialesData);
            })
            .catch((requestError) => {
                if (activo) setError(requestError.message);
            })
            .finally(() => {
                if (activo) setCargando(false);
            });
        return () => { activo = false; };
    }, []);

    const categorias = useMemo(
        () => [...new Set(libros.map((libro) => libro.categoria).filter(Boolean))].sort(),
        [libros],
    );
    const librosFiltrados = libros.filter((libro) => {
        const termino = busqueda.toLowerCase();
        return `${libro.titulo} ${libro.autor}`.toLowerCase().includes(termino) &&
            (!categoria || libro.categoria === categoria);
    });

    const abrirModal = (libro = null) => {
        setLibroActual(libro);
        setFormData(libro ? {
            titulo: libro.titulo,
            autor: libro.autor,
            categoria: libro.categoria,
            precio: libro.precio,
            stock: libro.stock,
            editorial_id: libro.editorial_id || "",
        } : blankForm);
        setError("");
        setModalAbierto(true);
    };

    const guardarLibro = async (event) => {
        event.preventDefault();
        setGuardando(true);
        setError("");
        try {
            const body = {
                ...formData,
                precio: Number(formData.precio),
                stock: Number(formData.stock),
                editorial_id: formData.editorial_id || null,
            };
            const guardado = await apiRequest(
                libroActual ? `/libros/${libroActual.id}` : "/libros",
                { method: libroActual ? "PUT" : "POST", body: JSON.stringify(body) },
            );
            setLibros((actuales) => libroActual
                ? actuales.map((libro) => libro.id === guardado.id ? guardado : libro)
                : [...actuales, guardado]);
            setModalAbierto(false);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setGuardando(false);
        }
    };

    const eliminarLibro = async (libro) => {
        if (!window.confirm(`¿Eliminar «${libro.titulo}»?`)) return;
        setError("");
        try {
            await apiRequest(`/libros/${libro.id}`, { method: "DELETE" });
            setLibros((actuales) => actuales.filter((item) => item.id !== libro.id));
        } catch (requestError) {
            setError(requestError.message);
        }
    };

    return (
        <div className="text-white p-2">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-serif mb-1">Catálogo de Libros</h1>
                    <p className="text-gray-400 text-sm">Gestiona el inventario de la base de datos.</p>
                </div>
                <button onClick={() => abrirModal()} className="bg-primary hover:opacity-80 text-white px-5 py-2.5 rounded-md flex items-center gap-2 font-medium">
                    <FaPlus /> Nuevo Libro
                </button>
            </div>

            {error && <p role="alert" className="mb-4 rounded border border-red-500/40 bg-red-500/10 p-3 text-red-300">{error}</p>}

            <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar por título o autor" className="w-full bg-black/20 border border-gray-700/50 text-sm rounded-md pl-10 pr-4 py-2.5 text-white" />
                </div>
                <select value={categoria} onChange={(event) => setCategoria(event.target.value)} className="bg-gray-900 border border-gray-700/50 text-sm rounded-md px-4 py-2.5 text-gray-300 w-full md:w-56">
                    <option value="">Todas las categorías</option>
                    {categorias.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
            </div>

            {cargando ? <p className="text-gray-400">Cargando catálogo…</p> : librosFiltrados.length === 0 ? (
                <p className="text-gray-400">No hay libros que coincidan con la búsqueda.</p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {librosFiltrados.map((libro) => (
                        <article key={libro.id} className="bg-black/20 rounded-lg border border-gray-700/50 overflow-hidden flex flex-col">
                            <div className="h-40 bg-gray-800 flex items-center justify-center relative">
                                <FaBookOpen className="text-5xl text-white/30" />
                                {/* Muestra el aviso cuando el stock del libro llegó a cero. */}
                                {Number(libro.stock) === 0 && <span className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">AGOTADO</span>}
                            </div>
                            <div className="p-4 flex-1 flex flex-col">
                                <span className="text-xs text-primary font-bold uppercase mb-1">{libro.categoria}</span>
                                <h2 className="font-bold text-lg text-gray-100">{libro.titulo}</h2>
                                <p className="text-sm text-gray-400 mb-3">{libro.autor}</p>
                                {libro.editorial?.nombre && <p className="text-xs text-gray-500 mb-3">{libro.editorial.nombre}</p>}
                                <div className="mt-auto flex justify-between border-t border-gray-700/50 pt-3">
                                    <div><p className="text-xs text-gray-400">Precio</p><p className="font-bold">Bs. {Number(libro.precio).toFixed(2)}</p></div>
                                    <div className="text-right"><p className="text-xs text-gray-400">Stock</p><p>{libro.stock} un.</p></div>
                                </div>
                            </div>
                            <div className="bg-black/40 flex justify-between px-2 py-2 border-t border-gray-700/50">
                                <button onClick={() => abrirModal(libro)} className="text-gray-300 p-2 flex items-center gap-2"><FaEdit /> Editar</button>
                                <button onClick={() => eliminarLibro(libro)} className="text-gray-300 hover:text-red-400 p-2 flex items-center gap-2"><FaTrash /> Borrar</button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {modalAbierto && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-3 sm:items-center sm:p-4">
                    <form onSubmit={guardarLibro} className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-lg border border-gray-700 bg-[#16171d] p-5 sm:max-h-[calc(100dvh-2rem)] sm:p-6">
                        <h2 className="text-xl font-bold mb-5">{libroActual ? "Editar libro" : "Nuevo libro"}</h2>
                        {error && <p role="alert" className="mb-3 text-red-300">{error}</p>}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {[
                                ["titulo", "Título", "text"],
                                ["autor", "Autor", "text"],
                                ["categoria", "Categoría", "text"],
                                ["precio", "Precio", "number"],
                                ["stock", "Stock", "number"],
                            ].map(([name, label, type]) => (
                                <label key={name} className="text-sm text-gray-300">{label}
                                    <input required name={name} type={type} min={type === "number" ? "0" : undefined} step={name === "precio" ? "0.01" : name === "stock" ? "1" : undefined} value={formData[name]} onChange={(event) => setFormData({ ...formData, [name]: event.target.value })} className="mt-1 w-full bg-black/30 border border-gray-600 rounded px-3 py-2 text-white" />
                                </label>
                            ))}
                            <label className="text-sm text-gray-300">Editorial
                                <select value={formData.editorial_id} onChange={(event) => setFormData({ ...formData, editorial_id: event.target.value })} className="mt-1 w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white">
                                    <option value="">Sin editorial</option>
                                    {editoriales.map((editorial) => <option key={editorial.id} value={editorial.id}>{editorial.nombre}</option>)}
                                </select>
                            </label>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button type="button" onClick={() => setModalAbierto(false)} className="px-4 py-2 text-gray-300">Cancelar</button>
                            <button disabled={guardando} type="submit" className="bg-primary px-4 py-2 rounded text-white disabled:opacity-50">{guardando ? "Guardando…" : "Guardar"}</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Catalogo;
