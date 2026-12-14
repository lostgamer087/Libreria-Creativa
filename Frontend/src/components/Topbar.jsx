import { AiOutlineMail, AiOutlineBell, AiOutlineMenu } from "react-icons/ai";

const Topbar = ({ isMenuOpen, onMenuClick }) => {
    return (
        <header className="flex h-16 w-full shrink-0 items-center justify-between border-b border-gray-300 bg-white px-4 sm:h-20 sm:px-6">
            <div className="flex items-center gap-3 text-lg font-bold text-gray-700 sm:text-xl">
                <button
                    type="button"
                    onClick={onMenuClick}
                    className="rounded p-2 text-gray-600 hover:bg-gray-100 md:hidden"
                    aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
                    aria-expanded={isMenuOpen}
                    aria-controls="sidebar-navigation"
                >
                    <AiOutlineMenu />
                </button>
                Bienvenido
            </div>
            
            <div className="flex items-center gap-3 sm:gap-6">
                <div className="hidden items-center gap-5 text-2xl text-gray-500 sm:flex">
                    <button className="hover:text-primary transition-colors">
                        <AiOutlineMail />
                    </button>
                    
                    <button className="hover:text-primary transition-colors">
                        <AiOutlineBell />
                    </button>
                    
                </div>

                <div className="hidden h-8 w-px bg-gray-300 sm:block"></div>

                <div className="flex items-center gap-2 sm:gap-3">
                    <div className="hidden flex-col text-right sm:flex">
                        <span className="font-bold text-sm text-gray-800">Ariel</span>
                        <span className="text-xs text-gray-500">Administrador</span>
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary font-bold text-white sm:h-10 sm:w-10">
                        A
                    </div>
                </div>
            </div>
        </header>
    )
}

export default Topbar;