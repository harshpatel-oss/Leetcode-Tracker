
import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Compare from './pages/Compare'
import Navbar from './components/Navbar'
export default function App(){
return (
<BrowserRouter>
<div className="min-h-screen">
<Navbar />
<main className="container mx-auto p-4">
<Routes>
<Route path="/" element={<Home />} />
<Route path="/compare" element={<Compare />} />
</Routes>
</main>
</div>
</BrowserRouter>
)
}