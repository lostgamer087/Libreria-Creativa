import { 
    AiOutlineMail, 
    AiOutlineBell, 
    AiOutlineMenu 
} from "react-icons/ai";

const Topbar = () => {
    return (
        <header className="bg-white h-20 border-b border-gray-300 flex items-center justify-between px-6 w-full">
            
            {/* IZQUIERDA: Texto de Bienvenida */}
            <div className="text-xl font-bold text-gray-700">
                Bienvenido
            </div>
            
            {/* DERECHA: Iconos + Perfil */}
            <div className="flex items-center gap-6">
                
                {/* 1. Bloque de Iconos (Correo, Campana, 3 líneas) */}
                <div className="flex items-center gap-5 text-gray-500 text-2xl">
                    <button className="hover:text-primary transition-colors">
                        <AiOutlineMail />
                    </button>
                    
                    <button className="hover:text-primary transition-colors">
                        <AiOutlineBell />
                    </button>
                    
                    <button className="hover:text-primary transition-colors">
                        <AiOutlineMenu />
                    </button>
                </div>

                {/* Línea divisoria vertical para separar iconos del perfil */}
                <div className="h-8 w-px bg-gray-300 mx-2"></div>

                {/* 2. Bloque de Perfil (Nombres + Avatar) */}
                <div className="flex items-center gap-3">
                    
                    {/* Textos del perfil (alineados a la derecha para que se vea más ordenado) */}
                    <div className="flex flex-col text-right">
                        <span className="font-bold text-sm text-gray-800">Ariel</span>
                        <span className="text-xs text-gray-500">Administrador</span>
                    </div>

                    {/* Avatar (sin el punto verde) */}
                    <div className="bg-secondary w-10 h-10 rounded-full flex items-center justify-center text-white font-bold">
                        A
                    </div>
                    
                </div>

            </div>
        </header>
    )
}

export default Topbar;