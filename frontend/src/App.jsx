import { useEffect, useState } from 'react'

function App() {
  const [fields, setFields] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    name: '', crop_type: '', planting_date: '', area_size: '', 
    stage: 'Planted', notes: '', user_id: 1 
  })

  const fetchFields = () => {
    fetch('http://127.0.0.1:8000/api/fields')
      .then(res => res.json())
      .then(data => setFields(data))
      .catch(err => console.error("Fetch error:", err))
  }

  useEffect(() => { fetchFields() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const url = editingId 
      ? `http://127.0.0.1:8000/api/fields/${editingId}` 
      : 'http://127.0.0.1:8000/api/fields'
    
    try {
      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        resetForm()
        fetchFields()
      }
    } catch (err) { console.error("Save error:", err) }
  }

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this field?")) {
      await fetch(`http://127.0.0.1:8000/api/fields/${id}`, { method: 'DELETE' })
      setFields(fields.filter(f => f.id !== id))
    }
  }

  const startEdit = (field) => {
    setEditingId(field.id)
    setFormData({ ...field })
  }

  const resetForm = () => {
    setEditingId(null)
    setFormData({ name: '', crop_type: '', planting_date: '', area_size: '', stage: 'Planted', notes: '', user_id: 1 })
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'At Risk': return 'bg-red-100 text-red-700 border-red-200'
      case 'Completed': return 'bg-blue-100 text-blue-700 border-blue-200'
      default: return 'bg-green-100 text-green-700 border-green-200'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-12 text-gray-900">
      <nav className="bg-green-700 text-white p-4 shadow-lg mb-8">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">SmartSeason <span className="font-light text-green-200">| Agent</span></h1>
          <span className="text-sm bg-green-800 px-3 py-1 rounded-full text-green-100 font-medium">Agent Afline</span>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 sticky top-6">
            <h3 className="text-lg font-bold mb-4 text-gray-700">{editingId ? "Update Field" : "Register New Field"}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Field Name</label>
                <input type="text" className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-green-500 outline-none" 
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              </div>
              
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Crop Type</label>
                <input type="text" className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-green-500 outline-none" 
                  value={formData.crop_type} onChange={e => setFormData({...formData, crop_type: e.target.value})} required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Size (Ha)</label>
                  <input type="number" className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-green-500 outline-none" 
                    value={formData.area_size} onChange={e => setFormData({...formData, area_size: e.target.value})} required />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Stage</label>
                  <select className="w-full p-2 border rounded mt-1 bg-white focus:ring-2 focus:ring-green-500 outline-none"
                    value={formData.stage} onChange={e => setFormData({...formData, stage: e.target.value})}>
                    <option value="Planted">Planted</option>
                    <option value="Growing">Growing</option>
                    <option value="Ready">Ready</option>
                    <option value="Harvested">Harvested</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Planting Date</label>
                <input type="date" className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-green-500 outline-none" 
                  value={formData.planting_date} onChange={e => setFormData({...formData, planting_date: e.target.value})} required />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-500 uppercase">Observations</label>
                <textarea className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-green-500 outline-none h-24 text-sm"
                  placeholder="Enter field notes..." value={formData.notes || ''} onChange={e => setFormData({...formData, notes: e.target.value})} />
              </div>

              <button type="submit" className={`w-full text-white font-bold py-3 rounded-lg shadow-md transition-all ${editingId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}`}>
                {editingId ? "Save Changes" : "Add Field to System"}
              </button>

              {editingId && (
                <button type="button" onClick={resetForm} className="w-full text-gray-500 text-sm mt-2 hover:underline">Cancel Editing</button>
              )}
            </form>
          </div>
        </div>

        {/* LIST SECTION */}
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Managed Fields</h3>
            <span className="text-sm font-semibold text-gray-500 bg-gray-200 px-3 py-1 rounded-full">{fields.length} Records</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map(field => (
              <div key={field.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-bold text-lg text-gray-800">{field.name}</h4>
                  <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase border ${getStatusColor(field.status)}`}>
                    {field.status || 'Active'}
                  </span>
                </div>
                
                <div className="text-sm text-gray-600 space-y-2">
                  <p><span className="font-medium text-gray-400">Crop:</span> {field.crop_type}</p>
                  <p><span className="font-medium text-gray-400">Stage:</span> <span className="text-green-700 font-bold">{field.stage}</span></p>
                  
                  {field.notes ? (
                    <div className="bg-gray-50 p-3 rounded-lg text-xs italic text-gray-600 border-l-4 border-green-500">
                      "{field.notes}"
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 italic">No notes available.</p>
                  )}
                </div>
                
                <div className="mt-6 flex justify-between items-center border-t pt-4">
                  <button onClick={() => startEdit(field)} className="text-blue-600 font-bold text-xs uppercase tracking-widest hover:text-blue-800 transition-colors">Edit</button>
                  <button onClick={() => handleDelete(field.id)} className="text-red-400 font-bold text-xs uppercase tracking-widest hover:text-red-600 transition-colors">Delete</button>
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