import { MdOutlineSpaceDashboard } from "react-icons/md";
import { FaPersonChalkboard } from "react-icons/fa6";
import { FaBook } from "react-icons/fa";
import { MdOutlineLibraryBooks } from "react-icons/md";
import logoLibreria from '../assets/logo.png'; 
import { NavLink } from 'react-router-dom';

const Sidebar = ({ isOpen, onClose }) => {
    const navLinkClass = ({ isActive }) => 
        isActive 
            ? "bg-black/20 h-10 flex items-center justify-center gap-4 rounded-md" 
            : "h-10 flex items-center justify-center gap-4 hover:bg-white/10 transition-colors rounded-md cursor-pointer";

    return (
        <aside
            id="sidebar-navigation"
            className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 flex-col bg-primary transition-transform duration-200 md:static md:z-auto md:h-screen md:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
            
            <div className="bg-white h-20 border-b border-gray-300 flex items-center justify-center p-1">
                <img 
                    src={logoLibreria} 
                    alt="Logo de la librería" 
                    className="h-full w-auto object-contain py-2" 
                />
            </div>
    
            <div className="h-20 flex items-center px-4 gap-3">
                <div className="bg-secondary w-10 h-10 rounded-full flex items-center justify-center text-white">
                    A
                </div>
                
                <div className="flex flex-col text-white">
                    <span className="font-bold">Ariel</span>
                    <span className="text-sm text-gray-300">Administrador</span>
                </div>
            </div>

            <nav className="flex flex-col gap-2 px-2">
                <div className="text-center text-white text-xl font-bold mb-4 uppercase tracking-widest">
                    LIBRERÍA
                </div>
    
                <NavLink to='/' className={navLinkClass} onClick={onClose}>
                    <MdOutlineSpaceDashboard color="ffffff" />
                    <span className="text-white font-medium">Panel Principal</span>
                </NavLink>
                
                <NavLink to="/editoriales" className={navLinkClass} onClick={onClose}>
                    <FaPersonChalkboard color="ffffff" />
                    <span className="text-white">Editoriales</span>
                </NavLink>
                
                <NavLink to="/catalogo" className={navLinkClass} onClick={onClose}>
                    <FaBook color="ffffff" />
                    <span className="text-white">Catálogo</span>
                </NavLink>
                
                <NavLink to="/ventas" className={navLinkClass} onClick={onClose}>
                    <MdOutlineLibraryBooks color="ffffff" />
                    <span className="text-white">Ventas</span>
                </NavLink>
            </nav>
        </aside>
    )
}

export default Sidebar;