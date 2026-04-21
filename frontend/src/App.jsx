import { useEffect, useState } from 'react'

function App() {
  const [fields, setFields] = useState([])
  const [editingId, setEditingId] = useState(null) // Track if we are editing
  const [formData, setFormData] = useState({
    name: '', crop_type: '', planting_date: '', area_size: '', user_id: 1 
  })

  const fetchFields = () => {
    fetch('http://127.0.0.1:8000/api/fields')
      .then(res => res.json())
      .then(data => setFields(data))
  }

  useEffect(() => { fetchFields() }, [])

  // Handle Form Submission (Both Create and Update)
  const handleSubmit = async (e) => {
    e.preventDefault()
    const url = editingId 
      ? `http://127.0.0.1:8000/api/fields/${editingId}` 
      : 'http://127.0.0.1:8000/api/fields'
    
    const method = editingId ? 'PUT' : 'POST'

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setFormData({ name: '', crop_type: '', planting_date: '', area_size: '', user_id: 1 })
        setEditingId(null)
        fetchFields()
      }
    } catch (err) { console.error("Error saving field:", err) }
  }

  // Load field data into form for editing
  const startEdit = (field) => {
    setEditingId(field.id)
    setFormData({
      name: field.name,
      crop_type: field.crop_type,
      planting_date: field.planting_date,
      area_size: field.area_size,
      user_id: 1
    })
  }

  const handleDelete = async (id) => {
    if (window.confirm("Delete this field?")) {
      await fetch(`http://127.0.0.1:8000/api/fields/${id}`, { method: 'DELETE' });
      fetchFields()
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <nav className="bg-green-700 text-white p-4 shadow-lg mb-8">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">SmartSeason</h1>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* FORM */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold mb-4">
              {editingId ? "Edit Field Details" : "Register New Field"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Field Name" className="w-full p-2 border rounded" 
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
              
              <input type="text" placeholder="Crop Type" className="w-full p-2 border rounded" 
                value={formData.crop_type} onChange={e => setFormData({...formData, crop_type: e.target.value})} required />
              
              <div className="grid grid-cols-2 gap-4">
                <input type="number" placeholder="Size" className="w-full p-2 border rounded" 
                  value={formData.area_size} onChange={e => setFormData({...formData, area_size: e.target.value})} required />
                <input type="date" className="w-full p-2 border rounded text-sm" 
                  value={formData.planting_date} onChange={e => setFormData({...formData, planting_date: e.target.value})} required />
              </div>

              <button type="submit" className={`w-full text-white font-bold py-2 rounded shadow ${editingId ? 'bg-blue-600' : 'bg-green-600'}`}>
                {editingId ? "Update Field" : "Add Field"}
              </button>

              {editingId && (
                <button type="button" onClick={() => {setEditingId(null); setFormData({name:'', crop_type:'', planting_date:'', area_size:'', user_id:1})}} 
                        className="w-full text-gray-500 text-sm mt-2">Cancel Edit</button>
              )}
            </form>
          </div>
        </div>

        {/* LIST */}
        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map(field => (
              <div key={field.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
                <h4 className="font-bold text-lg">{field.name}</h4>
                <p className="text-sm text-gray-600">{field.crop_type} — {field.area_size} Ha</p>
                
                <div className="mt-4 flex justify-between border-t pt-4">
                  <button onClick={() => startEdit(field)} className="text-blue-600 font-bold text-sm">Edit</button>
                  <button onClick={() => handleDelete(field.id)} className="text-red-500 font-bold text-sm">Delete</button>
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