import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './components/Dashboard'

import Catalogo from './pages/catalogo'
import Editoriales from './pages/editoriales'
import Ventas from './pages/ventas'
import './App.css'

function App() {
  return (
    <div className='flex h-screen bg-secondary'>
      
      <Sidebar />

      <div className='flex flex-col flex-1'>
        <Topbar />
        <main className='flex-1 overflow-y-auto p-6'>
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