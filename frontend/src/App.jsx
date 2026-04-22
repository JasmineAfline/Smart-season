import { useEffect, useState } from 'react'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null)
  const [fields, setFields] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [formData, setFormData] = useState({
    name: '', crop_type: '', planting_date: '', area_size: '', 
    stage: 'Planted', notes: '', user_id: '' 
  })

  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch('http://127.0.0.1:8000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      })
      const data = await res.json()
      if (res.ok) {
        localStorage.setItem('token', data.access_token)
        localStorage.setItem('user', JSON.stringify(data.user))
        setToken(data.access_token)
        setUser(data.user)
      } else { alert(data.message || "Login Failed") }
    } catch (err) { console.error(err) }
  }

  const handleLogout = () => {
    localStorage.removeItem('token'); localStorage.removeItem('user')
    setToken(''); setUser(null)
  }

  const fetchFields = () => {
    if (!token) return
    fetch('http://127.0.0.1:8000/api/fields', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setFields(Array.isArray(data) ? data : []))
    .catch(err => console.error(err))
  }

  useEffect(() => { fetchFields() }, [token])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const url = editingId ? `http://127.0.0.1:8000/api/fields/${editingId}` : 'http://127.0.0.1:8000/api/fields'
    
    // Logic: If Admin provided a user_id, use it. Otherwise, use current user's ID.
    const submissionData = {
      ...formData,
      user_id: formData.user_id || user.id
    }

    try {
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(submissionData)
      })

      const result = await res.json()

      if (res.ok) {
        resetForm()
        fetchFields()
      } else {
        alert("Error: " + (result.error || "Check your Agent ID"))
      }
    } catch (err) { console.error("Request failed", err) }
  }

  const handleDelete = async (id) => {
    if (window.confirm("Delete field?")) {
      await fetch(`http://127.0.0.1:8000/api/fields/${id}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      fetchFields()
    }
  }

  const resetForm = () => {
    setEditingId(null)
    setFormData({ name: '', crop_type: '', planting_date: '', area_size: '', stage: 'Planted', notes: '', user_id: '' })
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-green-100 text-center">
          <h2 className="text-3xl font-bold text-green-800 mb-2">SmartSeason</h2>
          <p className="text-gray-500 mb-6 font-medium">Field Management System</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="email" placeholder="Email" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-green-500"
              value={loginData.email} onChange={e => setLoginData({...loginData, email: e.target.value})} required />
            <input type="password" placeholder="Password" className="w-full p-3 border rounded-lg outline-none focus:ring-2 focus:ring-green-500"
              value={loginData.password} onChange={e => setLoginData({...loginData, password: e.target.value})} required />
            <button className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 transition-colors shadow-lg">Login</button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-12 text-gray-900">
      <nav className="bg-green-700 text-white p-4 shadow-lg mb-8">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">SmartSeason <span className="font-light text-green-200">| {user.role.toUpperCase()}</span></h1>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">{user.name}</span>
            <button onClick={handleLogout} className="bg-green-800 px-3 py-1 rounded-md text-xs hover:bg-red-700">Logout</button>
          </div>
        </div>
      </nav>

      {user.role === 'admin' && (
        <div className="max-w-6xl mx-auto px-4 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl shadow-sm border-t-4 border-green-500">
            <p className="text-gray-400 text-xs font-bold uppercase">Total Fields</p>
            <p className="text-2xl font-black">{fields.length}</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border-t-4 border-red-500">
            <p className="text-gray-400 text-xs font-bold uppercase">At Risk</p>
            <p className="text-2xl font-black text-red-600">{fields.filter(f => f.status === 'At Risk').length}</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm border-t-4 border-blue-500">
            <p className="text-gray-400 text-xs font-bold uppercase">Ready to Harvest</p>
            <p className="text-2xl font-black text-blue-600">{fields.filter(f => f.stage === 'Ready').length}</p>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 sticky top-6">
            <h3 className="text-lg font-bold mb-4">{editingId ? "Update Progress" : "Add New Field"}</h3>
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
               <input type="text" className="w-full p-2 border rounded" placeholder="Field Name"
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
                  disabled={user.role !== 'admin' && editingId !== null} required />
               
               <input type="text" className="w-full p-2 border rounded" placeholder="Crop Type"
                  value={formData.crop_type} onChange={e => setFormData({...formData, crop_type: e.target.value})} 
                  disabled={user.role !== 'admin' && editingId !== null} required />
               
               <div className="grid grid-cols-2 gap-2">
                 <input type="number" className="w-full p-2 border rounded" placeholder="Size (Ha)"
                    value={formData.area_size} onChange={e => setFormData({...formData, area_size: e.target.value})} 
                    disabled={user.role !== 'admin' && editingId !== null} required />
                 
                 <select className="w-full p-2 border rounded font-bold" 
                    value={formData.stage} onChange={e => setFormData({...formData, stage: e.target.value})}>
                      <option value="Planted">Planted</option>
                      <option value="Growing">Growing</option>
                      <option value="Ready">Ready</option>
                      <option value="Harvested">Harvested</option>
                 </select>
               </div>

               <input type="date" className="w-full p-2 border rounded" 
                  value={formData.planting_date} onChange={e => setFormData({...formData, planting_date: e.target.value})} 
                  disabled={user.role !== 'admin' && editingId !== null} required />

               {user.role === 'admin' && (
                 <div>
                   <label className="text-[10px] text-gray-400 font-bold uppercase">Assign Agent ID</label>
                   <input type="number" className="w-full p-2 border rounded bg-yellow-50"
                    value={formData.user_id} onChange={e => setFormData({...formData, user_id: e.target.value})} placeholder="e.g. 2" />
                 </div>
               )}

               <textarea className="w-full p-2 border rounded h-24" placeholder="Notes" 
                  value={formData.notes || ''} onChange={e => setFormData({...formData, notes: e.target.value})} />
               
               <button className="w-full bg-green-600 text-white font-bold py-3 rounded shadow hover:bg-green-700">
                {editingId ? "Save Changes" : "Create Field"}
               </button>
               {editingId && <button type="button" onClick={resetForm} className="w-full text-gray-400 text-xs mt-2 underline">Cancel</button>}
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xl font-bold mb-6 text-gray-700">{user.role === 'admin' ? "Global List" : "My Fields"}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map(field => (
              <div key={field.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-lg text-gray-800">{field.name}</h4>
                    <span className={`text-[10px] px-2 py-1 rounded font-bold uppercase border ${field.status === 'At Risk' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-green-50 text-green-700 border-green-100'}`}>
                      {field.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{field.crop_type} • <span className="text-green-600 font-bold">{field.stage}</span></p>
                  {field.notes && <div className="mt-3 p-2 bg-gray-50 rounded text-xs italic border-l-2 border-green-400">"{field.notes}"</div>}
                </div>
                <div className="mt-6 flex justify-between border-t pt-4">
                  <button onClick={() => {setEditingId(field.id); setFormData({...field})}} className="text-blue-600 text-xs font-bold uppercase">Update</button>
                  {user.role === 'admin' && <button onClick={() => handleDelete(field.id)} className="text-red-300 hover:text-red-600 text-xs font-bold uppercase">Delete</button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App