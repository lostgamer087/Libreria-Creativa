import { useEffect, useState } from "react";
import { FaPlus, FaSearch, FaBuilding, FaPhone, FaEnvelope, FaGlobe, FaEdit, FaTrash } from "react-icons/fa";
import { apiRequest } from "../services/api";

const blankForm = { nombre: "", email: "", telefono: "", pais: "" };

const Editoriales = () => {
    const [editoriales, setEditoriales] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [modalAbierto, setModalAbierto] = useState(false);
    const [editorialActual, setEditorialActual] = useState(null);
    const [formData, setFormData] = useState(blankForm);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;
        apiRequest("/editoriales")
            .then((data) => { if (activo) setEditoriales(data); })
            .catch((requestError) => { if (activo) setError(requestError.message); })
            .finally(() => { if (activo) setCargando(false); });
        return () => { activo = false; };
    }, []);

    const abrirModal = (editorial = null) => {
        setEditorialActual(editorial);
        setFormData(editorial ? {
            nombre: editorial.nombre,
            email: editorial.email || "",
            telefono: editorial.telefono || "",
            pais: editorial.pais || "",
        } : blankForm);
        setError("");
        setModalAbierto(true);
    };

    const guardarEditorial = async (event) => {
        event.preventDefault();
        setGuardando(true);
        setError("");
        try {
            const guardada = await apiRequest(
                editorialActual ? `/editoriales/${editorialActual.id}` : "/editoriales",
                { method: editorialActual ? "PUT" : "POST", body: JSON.stringify(formData) },
            );
            setEditoriales((actuales) => editorialActual
                ? actuales.map((item) => item.id === guardada.id ? { ...item, ...guardada } : item)
                : [...actuales, { ...guardada, librosActivos: 0 }]);
            setModalAbierto(false);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setGuardando(false);
        }
    };

    const eliminarEditorial = async (editorial) => {
        if (!window.confirm(`¿Eliminar la editorial «${editorial.nombre}»?`)) return;
        setError("");
        try {
            await apiRequest(`/editoriales/${editorial.id}`, { method: "DELETE" });
            setEditoriales((actuales) => actuales.filter((item) => item.id !== editorial.id));
        } catch (requestError) {
            setError(requestError.message);
        }
    };

    const filtradas = editoriales.filter((editorial) =>
        `${editorial.nombre} ${editorial.pais || ""}`.toLowerCase().includes(busqueda.toLowerCase()));

    return (
        <div className="text-white p-2">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-serif mb-1">Directorio de Editoriales</h1>
                    <p className="text-gray-400 text-sm">Gestiona las editoriales de la librería.</p>
                </div>
                <button onClick={() => abrirModal()} className="bg-primary hover:opacity-80 text-white px-5 py-2.5 rounded-md flex items-center gap-2">
                    <FaPlus /> Nueva Editorial
                </button>
            </div>
            {error && <p role="alert" className="mb-4 rounded border border-red-500/40 bg-red-500/10 p-3 text-red-300">{error}</p>}
            <div className="mb-8 relative w-full md:w-96">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar editorial" className="w-full bg-black/20 border border-gray-700/50 text-sm rounded-md pl-10 pr-4 py-2.5 text-white" />
            </div>

            {cargando ? <p className="text-gray-400">Cargando editoriales…</p> : filtradas.length === 0 ? (
                <p className="text-gray-400">No se encontraron editoriales.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filtradas.map((editorial) => (
                        <article key={editorial.id} className="bg-black/20 rounded-lg border border-gray-700/50 p-5 flex flex-col">
                            <div className="flex items-start gap-3 mb-4">
                                <div className="bg-white/5 p-3 rounded-lg border border-white/10"><FaBuilding className="text-2xl text-gray-300" /></div>
                                <div>
                                    <h2 className="font-bold text-lg text-gray-100">{editorial.nombre}</h2>
                                    <span className="text-xs text-gray-400">{Number(editorial.librosActivos || 0)} títulos</span>
                                </div>
                            </div>
                            <div className="flex flex-col gap-3 text-sm text-gray-400 mb-6 flex-1">
                                <div className="flex items-center gap-3"><FaEnvelope /><span>{editorial.email || "Sin correo"}</span></div>
                                <div className="flex items-center gap-3"><FaPhone /><span>{editorial.telefono || "Sin teléfono"}</span></div>
                                <div className="flex items-center gap-3"><FaGlobe /><span>{editorial.pais || "Sin país"}</span></div>
                            </div>
                            <div className="flex justify-end gap-2 border-t border-gray-700/50 pt-4">
                                <button onClick={() => abrirModal(editorial)} className="bg-black/30 text-gray-300 px-3 py-1.5 rounded flex items-center gap-2"><FaEdit /> Editar</button>
                                <button onClick={() => eliminarEditorial(editorial)} className="bg-black/30 text-gray-300 hover:text-red-400 px-3 py-1.5 rounded flex items-center gap-2"><FaTrash /> Borrar</button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {modalAbierto && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-3 sm:items-center sm:p-4">
                    <form onSubmit={guardarEditorial} className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-lg border border-gray-700 bg-[#16171d] sm:max-h-[calc(100dvh-2rem)]">
                        <div className="p-5 border-b border-gray-700"><h2 className="text-xl font-bold">{editorialActual ? "Editar editorial" : "Nueva editorial"}</h2></div>
                        <div className="p-6 flex flex-col gap-4">
                            {[
                                ["nombre", "Nombre", "text", true],
                                ["email", "Correo electrónico", "email", false],
                                ["telefono", "Teléfono", "text", false],
                                ["pais", "País", "text", false],
                            ].map(([name, label, type, required]) => (
                                <label key={name} className="text-sm text-gray-300">{label}
                                    <input required={required} type={type} name={name} value={formData[name]} onChange={(event) => setFormData({ ...formData, [name]: event.target.value })} className="mt-1 w-full bg-black/30 border border-gray-600 rounded px-3 py-2 text-white" />
                                </label>
                            ))}
                        </div>
                        <div className="p-5 border-t border-gray-700 flex justify-end gap-3">
                            <button type="button" onClick={() => setModalAbierto(false)} className="px-4 py-2 text-gray-300">Cancelar</button>
                            <button disabled={guardando} type="submit" className="bg-primary px-4 py-2 rounded text-white disabled:opacity-50">{guardando ? "Guardando…" : "Guardar"}</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Editoriales;
