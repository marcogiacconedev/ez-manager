import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import TaskPage from './pages/TaskPage'
import ShoppingListPage from './pages/ShoppingListPage'
import HomePage from './pages/HomePage'
import TaskForm from './pages/TaskForm'
import ShoppingListForm from './pages/ShoppingListForm'
import ItemPage from './pages/ItemPage'
import ItemForm from './pages/ItemForm'
import NavDrawer from './components/NavDrawer'
import { NavProvider } from './context/NavContext'
import LinkPage from './pages/LinkPage'
import LinkForm from './pages/LinkForm'
import NotFoundPage from './pages/NotFoundPage'

function App() {

  return (
    <NavProvider>
    <BrowserRouter>
      <NavDrawer />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/home" element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        } />
        <Route path="/tasks" element={
          <ProtectedRoute>
            <TaskPage />
          </ProtectedRoute>
        } />
        <Route path='/tasks/create/' element={
          <ProtectedRoute>
            <TaskForm />
          </ProtectedRoute>
        }/>
        <Route path='/tasks/create/:taskId' element={
          <ProtectedRoute>
            <TaskForm />
          </ProtectedRoute>
        }/>
        <Route path="/shopping" element={
          <ProtectedRoute>
            <ShoppingListPage />
          </ProtectedRoute>
        } />
        <Route path="/shopping/create/" element={
          <ProtectedRoute>
            <ShoppingListForm />
          </ProtectedRoute>
        } />
        <Route path="/shopping/create/:shoppingListIdFromUrl" element={
          <ProtectedRoute>
            <ShoppingListForm />
          </ProtectedRoute>
        } />
        <Route path="/items" element={
          <ProtectedRoute>
            <ItemPage />
          </ProtectedRoute>
        } />      
        <Route path="/items/create" element={
          <ProtectedRoute>
            <ItemForm />
          </ProtectedRoute>
        } />     
        <Route path="/items/create/:itemIdFromUrl" element={
          <ProtectedRoute>
            <ItemForm />
          </ProtectedRoute>
        } />                 
        <Route path="/links" element={
          <ProtectedRoute>
            <LinkPage />
          </ProtectedRoute>
        } />
        <Route path="/links/create" element={
          <ProtectedRoute>
            <LinkForm />
          </ProtectedRoute>
        } />
        <Route path="/links/create/:linkId" element={
          <ProtectedRoute>
            <LinkForm />
          </ProtectedRoute>
        } />
        <Route path="*" element={
          <ProtectedRoute>
            <NotFoundPage />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
    </NavProvider>
  )
}

export default App