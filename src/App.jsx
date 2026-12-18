import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import { categories } from './data/navigation.js'
import Home from './pages/Home.jsx'
import Recipe from './pages/Recipe.jsx'
import { About, Category, NotFound } from './pages/Pages.jsx'
import './styles/layout.css'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="recipes" element={<Category />} />
        {Object.keys(categories).map((id) => (
          <Route key={id} path={id} element={<Category category={id} />} />
        ))}
        <Route path="recipe/:id" element={<Recipe />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
