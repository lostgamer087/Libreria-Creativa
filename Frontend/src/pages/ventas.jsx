import { useEffect, useMemo, useState } from "react";
import { FaPlus, FaSearch, FaFileInvoiceDollar, FaFire, FaTrophy, FaDownload } from "react-icons/fa";
import { MdTrendingUp, MdAttachMoney } from "react-icons/md";
import { apiRequest, downloadInvoice } from "../services/api";

const formatDate = (date) => new Date(date).toLocaleDateString("es-ES", {
    day: "2-digit", month: "short", year: "numeric",
});

const Ventas = () => {
    const [ventas, setVentas] = useState([]);
    const [libros, setLibros] = useState([]);
    const [resumen, setResumen] = useState({ clientes: 0, ventasMes: 0, ingresos: 0, masVendidos: [] });
    const [busqueda, setBusqueda] = useState("");
    const [modalAbierto, setModalAbierto] = useState(false);
    const [ciCliente, setCiCliente] = useState("");
    const [nombreCliente, setNombreCliente] = useState("");
    const [ventaAnonima, setVentaAnonima] = useState(false);
    const [libroId, setLibroId] = useState("");
    const [cantidad, setCantidad] = useState(1);
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    // Carga historial, libros y resumen desde el backend.
    useEffect(() => {
        let activo = true;
        Promise.all([
            apiRequest("/ventas"),
            apiRequest("/libros"),
            apiRequest("/dashboard"),
        ])
            .then(([ventasData, librosData, dashboard]) => {
                if (!activo) return;
                setVentas(ventasData);
                setLibros(librosData);
                setResumen(dashboard);
            })
            .catch((requestError) => { if (activo) setError(requestError.message); })
            .finally(() => { if (activo) setCargando(false); });
        return () => { activo = false; };
    }, []);

    const libroSeleccionado = libros.find((libro) => String(libro.id) === libroId);
    // Total de vista previa; el backend vuelve a calcularlo al registrar.
    const total = libroSeleccionado ? Number(libroSeleccionado.precio) * cantidad : 0;
    const ventasFiltradas = useMemo(() => ventas.filter((venta) => {
        const termino = busqueda.toLowerCase();
        return String(venta.id).includes(termino) ||
            (venta.nombre_cliente || venta.cliente?.nombre || "").toLowerCase().includes(termino) ||
            (venta.ci_cliente || venta.cliente?.ci || "").toLowerCase().includes(termino);
    }), [ventas, busqueda]);

    const descargarComprobante = async (ventaId) => {
        setError("");
        try {
            await downloadInvoice(ventaId);
        } catch (requestError) {
            setError(requestError.message);
        }
    };

    // Envía la venta al backend y actualiza la pantalla si se guarda correctamente.
    const registrarVenta = async (event) => {
        event.preventDefault();
        setGuardando(true);
        setError("");
        try {
            const nuevaVenta = await apiRequest("/ventas", {
                method: "POST",
                body: JSON.stringify({
                    cliente: ventaAnonima ? null : { ci: ciCliente, nombre: nombreCliente },
                    items: [{ libro_id: Number(libroId), cantidad: Number(cantidad) }],
                }),
            });
            setVentas((actuales) => [nuevaVenta, ...actuales]);
            setLibros((actuales) => actuales.map((libro) =>
                libro.id === Number(libroId)
                    ? { ...libro, stock: Number(libro.stock) - Number(cantidad) }
                    : libro));
            setResumen((actual) => ({
                ...actual,
                clientes: actual.clientes + Number(nuevaVenta.clienteNuevo),
                ventasMes: actual.ventasMes + 1,
                ingresos: Number(actual.ingresos) + Number(nuevaVenta.total),
            }));
            setModalAbierto(false);
            setCiCliente("");
            setNombreCliente("");
            setVentaAnonima(false);
            setLibroId("");
            setCantidad(1);
            try {
                await downloadInvoice(nuevaVenta.id);
            } catch (invoiceError) {
                setError(`La venta #${nuevaVenta.id} se guardó, pero no se pudo descargar el comprobante: ${invoiceError.message}`);
            }
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="text-white p-2">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-serif mb-1">Historial de Ventas</h1>
                    <p className="text-gray-400 text-sm">Transacciones registradas en la base de datos.</p>
                </div>
                <button onClick={() => { setError(""); setModalAbierto(true); }} className="bg-primary hover:opacity-80 text-white px-5 py-2.5 rounded-md flex items-center gap-2">
                    <FaPlus /> Nueva Venta
                </button>
            </div>

            {error && <p role="alert" className="mb-4 rounded border border-red-500/40 bg-red-500/10 p-3 text-red-300">{error}</p>}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-black/20 p-6 rounded-lg border border-gray-700/50 flex items-center gap-4"><div className="bg-green-500/20 p-3 rounded-full text-green-400 text-2xl"><MdAttachMoney /></div><div><p className="text-gray-400 text-sm">Ingresos del Mes</p><p className="text-2xl font-bold">Bs. {Number(resumen.ingresos).toFixed(2)}</p></div></div>
                <div className="bg-black/20 p-6 rounded-lg border border-gray-700/50 flex items-center gap-4"><div className="bg-blue-500/20 p-3 rounded-full text-blue-400 text-2xl"><FaFileInvoiceDollar /></div><div><p className="text-gray-400 text-sm">Ventas del Mes</p><p className="text-2xl font-bold">{resumen.ventasMes}</p></div></div>
                <div className="bg-black/20 p-6 rounded-lg border border-gray-700/50 flex items-center gap-4"><div className="bg-purple-500/20 p-3 rounded-full text-purple-400 text-2xl"><MdTrendingUp /></div><div><p className="text-gray-400 text-sm">Clientes registrados</p><p className="text-2xl font-bold">{resumen.clientes}</p></div></div>
            </div>

            <section className="mb-8">
                <div className="flex items-center gap-2 mb-4"><FaFire className="text-orange-500 text-xl" /><h2 className="text-xl font-bold font-serif">Más Vendidos</h2></div>
                {resumen.masVendidos.length === 0 ? <p className="text-sm text-gray-400">Aún no hay ventas registradas.</p> : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {resumen.masVendidos.map((item, index) => (
                            <div key={item.libro_id} className="bg-black/20 p-5 rounded-lg border border-gray-700/50 flex items-start gap-4">
                                <FaTrophy className={`mt-1 text-2xl ${index === 0 ? "text-yellow-400" : "text-gray-400"}`} />
                                <div><h3 className="font-bold text-sm">{item.libro?.titulo}</h3><p className="text-xs text-gray-400">{item.libro?.autor}</p><span className="text-xs text-gray-300">{item.unidadesVendidas} unidades</span></div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="bg-black/20 rounded-lg border border-gray-700/50 overflow-hidden">
                <div className="p-4 border-b border-gray-700/50 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                    <h2 className="font-bold text-lg">Transacciones</h2>
                    <div className="relative"><FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar venta o cliente..." className="bg-black/30 border border-gray-600 text-sm rounded-md pl-10 pr-4 py-2 text-white w-full sm:w-64" /></div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead><tr className="bg-black/40 text-gray-400 text-sm"><th className="p-4 font-medium">Venta</th><th className="p-4 font-medium">Fecha</th><th className="p-4 font-medium">Cliente</th><th className="p-4 font-medium">Artículos</th><th className="p-4 font-medium">Total</th><th className="p-4 font-medium">Comprobante</th></tr></thead>
                        <tbody>
                            {cargando ? <tr><td colSpan="6" className="p-4 text-gray-400">Cargando ventas…</td></tr> : ventasFiltradas.length === 0 ? <tr><td colSpan="6" className="p-4 text-gray-400">No hay ventas para mostrar.</td></tr> : ventasFiltradas.map((venta) => (
                                <tr key={venta.id} className="border-b border-gray-700/50 text-sm">
                                    <td className="p-4 font-mono">#{venta.id}</td>
                                    <td className="p-4">{formatDate(venta.fecha)}</td>
                                    <td className="p-4">
                                        {venta.nombre_cliente || venta.cliente?.nombre || "Venta anónima"}
                                        {(venta.ci_cliente || venta.cliente?.ci) && <span className="block text-xs text-gray-400">CI: {venta.ci_cliente || venta.cliente.ci}</span>}
                                    </td>
                                    <td className="p-4">{(venta.detalles || []).reduce((sum, item) => sum + Number(item.cantidad), 0)}</td>
                                    <td className="p-4 font-bold">Bs. {Number(venta.total).toFixed(2)}</td>
                                    <td className="p-4">
                                        <button onClick={() => descargarComprobante(venta.id)} className="flex items-center gap-2 text-primary hover:opacity-80" aria-label={`Descargar comprobante de la venta ${venta.id}`}>
                                            <FaDownload /> PDF
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {modalAbierto && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-3 sm:items-center sm:p-4">
                    <form onSubmit={registrarVenta} className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-lg overflow-y-auto rounded-lg border border-gray-700 bg-[#16171d] sm:max-h-[calc(100dvh-2rem)]">
                        <div className="p-5 border-b border-gray-700"><h2 className="text-xl font-bold">Registrar Nueva Venta</h2></div>
                        <div className="p-6 flex flex-col gap-4">
                            <label className="flex items-center gap-2 text-sm text-gray-300">
                                <input
                                    type="checkbox"
                                    checked={ventaAnonima}
                                    onChange={(event) => {
                                        setVentaAnonima(event.target.checked);
                                        if (event.target.checked) {
                                            setCiCliente("");
                                            setNombreCliente("");
                                        }
                                    }}
                                />
                                Venta anónima (sin CI)
                            </label>
                            {/* El CI identifica al cliente; en modo anónimo no se solicitan sus datos. */}
                            {!ventaAnonima && (
                                <>
                                    <label className="text-sm text-gray-300">CI
                                        <input required maxLength={30} value={ciCliente} onChange={(event) => setCiCliente(event.target.value)} className="mt-1 w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white" />
                                    </label>
                                    <label className="text-sm text-gray-300">Nombre completo
                                        <input required maxLength={255} value={nombreCliente} onChange={(event) => setNombreCliente(event.target.value)} className="mt-1 w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white" />
                                    </label>
                                </>
                            )}
                            <label className="text-sm text-gray-300">Libro
                                <select required value={libroId} onChange={(event) => setLibroId(event.target.value)} className="mt-1 w-full bg-gray-900 border border-gray-600 rounded px-3 py-2 text-white">
                                    <option value="">Selecciona un libro disponible</option>
                                    {libros.filter((libro) => Number(libro.stock) > 0).map((libro) => <option key={libro.id} value={libro.id}>{libro.titulo} — Bs. {Number(libro.precio).toFixed(2)} (stock {libro.stock})</option>)}
                                </select>
                            </label>
                            <div className="flex gap-4 items-end">
                                <label className="flex-1 text-sm text-gray-300">Cantidad
                                    <input required type="number" min="1" max={libroSeleccionado?.stock || 1} value={cantidad} onChange={(event) => setCantidad(Number(event.target.value))} className="mt-1 w-full bg-black/30 border border-gray-600 rounded px-3 py-2 text-white" />
                                </label>
                                <p className="flex-1 text-sm text-gray-300">Total <strong className="block text-lg text-green-400">Bs. {total.toFixed(2)}</strong></p>
                            </div>
                            {libros.every((libro) => Number(libro.stock) === 0) && <p className="text-sm text-yellow-300">Se necesita al menos un libro con stock.</p>}
                        </div>
                        <div className="p-5 border-t border-gray-700 flex justify-end gap-3">
                            <button type="button" onClick={() => setModalAbierto(false)} className="px-4 py-2 text-gray-300">Cancelar</button>
                            <button disabled={guardando || !libroSeleccionado || cantidad < 1 || cantidad > Number(libroSeleccionado?.stock)} type="submit" className="bg-primary px-4 py-2 rounded text-white disabled:opacity-50">{guardando ? "Registrando…" : "Confirmar venta"}</button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Ventas;
