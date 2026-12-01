import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="p-5 sm:p-8">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-[#8490A5]">
        We'll build this page in the next development steps.
      </p>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/teams" element={<PlaceholderPage title="Teams" />} />
          <Route path="/projects" element={<PlaceholderPage title="Projects" />} />
          <Route path="/tasks" element={<PlaceholderPage title="Tasks" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App