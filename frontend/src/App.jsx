import { useEffect, useState } from 'react'

function App() {
  // 1. DYNAMIC API URL: Use the live link when deployed, or localhost when developing
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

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
      const res = await fetch(`${API_BASE_URL}/login`, {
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
    fetch(`${API_BASE_URL}/fields`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setFields(Array.isArray(data) ? data : []))
    .catch(err => console.error(err))
  }

  useEffect(() => { fetchFields() }, [token])

  const handleSubmit = async (e) => {
    e.preventDefault()
    // Use dynamic URL for PUT or POST
    const url = editingId ? `${API_BASE_URL}/fields/${editingId}` : `${API_BASE_URL}/fields`
    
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
      await fetch(`${API_BASE_URL}/fields/${id}`, { 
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
          <h2 className="text-3xl font-bold text-green-800 mb-2 tracking-tight">SmartSeason</h2>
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
          <h1 className="text-2xl font-bold tracking-tight uppercase">SmartSeason <span className="font-light text-green-200">| {user.role}</span></h1>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">{user.name}</span>
            <button onClick={handleLogout} className="bg-green-800 px-3 py-1 rounded-md text-xs font-bold hover:bg-red-700 transition-colors">Logout</button>
          </div>
        </div>
      </nav>

      {user.role === 'admin' && (
        <div className="max-w-6xl mx-auto px-4 mb-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border-l-8 border-green-500 hover:shadow-md transition-shadow">
            <p className="text-gray-400 text-xs font-black uppercase tracking-wider">Total Estate</p>
            <p className="text-3xl font-black text-gray-800">{fields.length} <span className="text-sm font-normal text-gray-400">Fields</span></p>
          </div>
          <div className={`bg-white p-6 rounded-2xl shadow-sm border-l-8 border-red-500 transition-all ${fields.filter(f => f.status === 'At Risk').length > 0 ? 'ring-2 ring-red-100 animate-pulse' : ''}`}>
            <p className="text-gray-400 text-xs font-black uppercase tracking-wider text-red-400">Action Required</p>
            <p className="text-3xl font-black text-red-600">{fields.filter(f => f.status === 'At Risk').length} <span className="text-sm font-normal text-gray-400">At Risk</span></p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border-l-8 border-blue-500 hover:shadow-md transition-shadow">
            <p className="text-gray-400 text-xs font-black uppercase tracking-wider text-blue-400">Harvest Success</p>
            <p className="text-3xl font-black text-blue-600">{fields.filter(f => f.status === 'Completed').length} <span className="text-sm font-normal text-gray-400">Completed</span></p>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 sticky top-6">
            <h3 className="text-lg font-black uppercase tracking-tight mb-4 text-gray-700">{editingId ? "Update Progress" : "Register Field"}</h3>
            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
               <input type="text" className="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none transition-all" placeholder="Field Name"
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
                  disabled={user.role !== 'admin' && editingId !== null} required />
               
               <input type="text" className="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none transition-all" placeholder="Crop Type"
                  value={formData.crop_type} onChange={e => setFormData({...formData, crop_type: e.target.value})} 
                  disabled={user.role !== 'admin' && editingId !== null} required />
               
               <div className="grid grid-cols-2 gap-2">
                 <input type="number" className="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none transition-all" placeholder="Size (Ha)"
                    value={formData.area_size} onChange={e => setFormData({...formData, area_size: e.target.value})} 
                    disabled={user.role !== 'admin' && editingId !== null} required />
                 
                 <select className="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none transition-all font-bold" 
                    value={formData.stage} onChange={e => setFormData({...formData, stage: e.target.value})}>
                      <option value="Planted">Planted</option>
                      <option value="Growing">Growing</option>
                      <option value="Ready">Ready</option>
                      <option value="Harvested">Harvested</option>
                 </select>
               </div>

               <input type="date" className="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none transition-all" 
                  value={formData.planting_date} onChange={e => setFormData({...formData, planting_date: e.target.value})} 
                  disabled={user.role !== 'admin' && editingId !== null} required />

               {user.role === 'admin' && (
                 <div>
                   <label className="text-[10px] text-gray-400 font-black uppercase ml-1">Assign Agent ID</label>
                   <input type="number" className="w-full p-3 border rounded-xl bg-yellow-50 focus:ring-2 focus:ring-yellow-400 outline-none transition-all"
                    value={formData.user_id} onChange={e => setFormData({...formData, user_id: e.target.value})} placeholder="Agent #ID" />
                 </div>
               )}

               <textarea className="w-full p-3 border rounded-xl bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none transition-all h-24" placeholder="Observation Notes..." 
                  value={formData.notes || ''} onChange={e => setFormData({...formData, notes: e.target.value})} />
               
               <button className="w-full bg-green-600 text-white font-black py-4 rounded-xl shadow-lg hover:bg-green-700 hover:-translate-y-1 transition-all uppercase tracking-wider">
                {editingId ? "Save Updates" : "Create Field"}
               </button>
               {editingId && <button type="button" onClick={resetForm} className="w-full text-gray-400 text-xs font-bold mt-2 hover:text-red-500 transition-colors underline">Cancel Edit</button>}
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xl font-black mb-6 text-gray-700 uppercase tracking-tight">{user.role === 'admin' ? "Global Monitor" : "My Assigned Fields"}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fields.map(field => {
              const stages = ['Planted', 'Growing', 'Ready', 'Harvested'];
              const progress = ((stages.indexOf(field.stage) + 1) / stages.length) * 100;
              
              return (
                <div key={field.id} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300">
                  <div className={`h-2 w-full ${field.status === 'At Risk' ? 'bg-red-500' : field.status === 'Completed' ? 'bg-blue-500' : 'bg-green-500'}`}></div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-black text-xl text-gray-800 leading-tight">{field.name}</h4>
                        <p className="text-xs font-black text-green-600 uppercase tracking-widest">{field.crop_type}</p>
                      </div>
                      <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase border-2 ${
                        field.status === 'At Risk' ? 'bg-red-50 text-red-600 border-red-200' : 
                        field.status === 'Completed' ? 'bg-blue-50 text-blue-600 border-blue-200' : 
                        'bg-green-50 text-green-700 border-green-200'
                      }`}>
                        {field.status}
                      </span>
                    </div>

                    <div className="mb-4">
                      <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase mb-1">
                        <span>Cycle Progress</span>
                        <span>{field.stage}</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                        <div className="bg-green-500 h-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4 bg-gray-50 p-3 rounded-xl">
                       <div>
                          <p className="text-[9px] font-black text-gray-400 uppercase">Planting Date</p>
                          <p className="text-xs font-bold text-gray-700">{field.planting_date}</p>
                       </div>
                       <div>
                          <p className="text-[9px] font-black text-gray-400 uppercase">Land Area</p>
                          <p className="text-xs font-bold text-gray-700">{field.area_size} Ha</p>
                       </div>
                    </div>

                    {field.notes && (
                      <div className="mb-6 p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-400 text-[11px] text-gray-600 italic">
                        "{field.notes}"
                      </div>
                    )}

                    <div className="flex justify-between items-center border-t pt-4">
                      <button onClick={() => {setEditingId(field.id); setFormData({...field})}} className="bg-gray-100 hover:bg-blue-600 hover:text-white text-gray-600 px-4 py-2 rounded-lg text-xs font-black transition-all uppercase">
                        Update
                      </button>
                      {user.role === 'admin' && (
                        <button onClick={() => handleDelete(field.id)} className="text-gray-300 hover:text-red-600 text-[10px] font-black uppercase tracking-widest transition-colors">
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App