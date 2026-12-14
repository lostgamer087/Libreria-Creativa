import { useEffect, useState } from "react";
import { FaBook, FaMoneyBillWave, FaUsers, FaFileInvoiceDollar } from "react-icons/fa";
import { apiRequest } from "../services/api";

const Dashboard = () => {
    const [datos, setDatos] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let activo = true;
        apiRequest("/dashboard")
            .then((data) => { if (activo) setDatos(data); })
            .catch((requestError) => { if (activo) setError(requestError.message); });
        return () => { activo = false; };
    }, []);

    const tarjetas = datos ? [
        { titulo: "Libros en Catálogo", valor: datos.libros, icono: <FaBook className="text-blue-400 text-xl" /> },
        { titulo: "Ingresos del Mes", valor: `Bs. ${Number(datos.ingresos).toFixed(2)}`, icono: <FaMoneyBillWave className="text-green-400 text-xl" /> },
        { titulo: "Clientes Registrados", valor: datos.clientes, icono: <FaUsers className="text-purple-400 text-xl" /> },
        { titulo: "Ventas del Mes", valor: datos.ventasMes, icono: <FaFileInvoiceDollar className="text-orange-400 text-xl" /> },
    ] : [];

    return (
        <div className="text-white p-2">
            <div className="mb-8">
                <h1 className="text-3xl font-bold font-serif mb-1">Panel Principal</h1>
                <p className="text-gray-400 text-sm">Resumen obtenido de la base de datos.</p>
            </div>
            {error && <p role="alert" className="mb-4 rounded border border-red-500/40 bg-red-500/10 p-3 text-red-300">{error}</p>}
            {!datos && !error && <p className="text-gray-400">Cargando resumen…</p>}
            {datos && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {tarjetas.map((tarjeta) => (
                            <div key={tarjeta.titulo} className="bg-black/20 p-6 rounded-lg border border-gray-700/50 flex flex-col gap-3">
                                <div className="flex justify-between items-center"><span className="text-gray-400 text-sm font-medium">{tarjeta.titulo}</span>{tarjeta.icono}</div>
                                <p className="text-3xl font-bold">{tarjeta.valor}</p>
                            </div>
                        ))}
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <section className="bg-black/20 p-6 rounded-lg border border-gray-700/50">
                            <h2 className="font-bold text-lg mb-4">Ventas Recientes</h2>
                            {datos.recientes.length === 0 ? <p className="text-sm text-gray-400">Aún no hay ventas.</p> : (
                                <div className="flex flex-col gap-4">
                                    {datos.recientes.map((venta) => (
                                        <div key={venta.id} className="flex flex-wrap items-center gap-3 border-b border-gray-700/50 pb-3 last:border-0">
                                            <span className="font-mono text-gray-300">Venta #{venta.id}</span>
                                            <span className="text-gray-400">{venta.nombre_cliente || venta.cliente?.nombre || "Venta anónima"}</span>
                                            <span className="ml-auto text-sm font-bold">Bs. {Number(venta.total).toFixed(2)}</span>
                                            <span className="text-xs text-gray-500">{new Date(venta.fecha).toLocaleDateString("es-ES")}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                        <section className="bg-black/20 p-6 rounded-lg border border-gray-700/50">
                            <h2 className="font-bold text-lg mb-4">Libros Más Vendidos</h2>
                            {datos.masVendidos.length === 0 ? <p className="text-sm text-gray-400">Aún no hay ventas.</p> : (
                                <div className="flex flex-col gap-4">
                                    {datos.masVendidos.map((item, index) => (
                                        <div key={item.libro_id} className="flex items-center gap-3 border-b border-gray-700/50 pb-3 last:border-0">
                                            <span className="text-primary font-bold">{index + 1}.</span>
                                            <span className="text-gray-200">{item.libro?.titulo}</span>
                                            <span className="ml-auto text-sm text-gray-400">{item.unidadesVendidas} unidades</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </>
            )}
        </div>
    );
};

export default Dashboard;
