import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './components/Dashboard'

import Catalogo from './pages/catalogo'
import Editoriales from './pages/editoriales'
import Ventas from './pages/ventas'
import './App.css'

function App() {
  const [sidebarAbierto, setSidebarAbierto] = useState(false);

  return (
    <div className='flex min-h-dvh bg-secondary md:h-dvh md:min-h-0'>
      {sidebarAbierto && (
        <button
          type="button"
          aria-label="Cerrar menú"
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setSidebarAbierto(false)}
        />
      )}
      <Sidebar
        isOpen={sidebarAbierto}
        onClose={() => setSidebarAbierto(false)}
      />

      <div className='flex min-w-0 flex-1 flex-col'>
        <Topbar
          isMenuOpen={sidebarAbierto}
          onMenuClick={() => setSidebarAbierto((abierto) => !abierto)}
        />
        <main className='min-w-0 flex-1 overflow-y-auto p-4 sm:p-6'>
        <Routes>
          <Route path='/' element={<Dashboard />} />
          <Route path='/catalogo' element={<Catalogo />} />
          <Route path='/editoriales' element={<Editoriales />} />
          <Route path='/ventas' element={<Ventas />} />
        </Routes>
        </main>
      </div>

    </div>
  )
}

export default App