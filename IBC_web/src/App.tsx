import './App.css'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ScrollTop } from './components/ScrollTop'
import Home from './pages/Home'
import Ministries from './pages/Ministries'
import ErrorPage from './pages/ErrorPage'
import Navbar from './components/Elements/Navbar'
import Footer from './components/Elements/Footer'

const StudioPage = lazy(() => import('./sanity/StudioPage').then((module) => ({ default:module.StudioPage})))

function SiteLayout() {
  return (
    <div className='bg-white min-h-screen flex flex-col'>
      <Navbar />
      <main className='grow'>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ministerios" element={<Ministries />} />
          <Route path="*" element={<ErrorPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <ScrollTop />
      <Routes>
        <Route
          path="/studio/*"
          element={
            <Suspense fallback={<div className='p-8 text-center'>Cargando Sanity Studio...</div>}>
              <StudioPage />
            </Suspense>
          }
        />
        <Route path="*" element={<SiteLayout />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
