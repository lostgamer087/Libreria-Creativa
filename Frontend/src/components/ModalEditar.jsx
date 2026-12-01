function ModalEditar({nombre,usuario,cerrar}){
    return(
        <div className="fixed inset-0 flex items-center justify-center bg-black/25">
            
            <div className="w-80 h-100 bg-white rounded-2xl p-10 flex flex-col">
               <p>{nombre}</p>
                <h2 className="text-gray-600 text-xl mb-2">Editar Estudiantes</h2>
                <label className="block">Nombre</label>
                <input type="text" value={usuario.firstName}  className="border border-gray-400 w-full p-2 m-2 rounded-2xl"/>
                <label className="block">Apellido</label>
               <input type="text" value={usuario.lastName}  className="border border-gray-400 w-full p-2 m-2 rounded-2xl"/>
                <label className="block">Edad</label>
                <input type="text" value={usuario.age}  className="border border-gray-400 w-full p-2 m-2 rounded-2xl"/>
                <div className="flex-1 flex items-center justify-end gap-4">
                    <button className="px-3 py-2 bg-green-500 rounded-3xl">Guardar</button>
                    <button  className="px-3 py-2 rounded-3xl border border-gray-300"
                     onClick={cerrar}
                    >Cerrar</button>
                </div>
            </div>
        </div>
    )
}
export default ModalEditar