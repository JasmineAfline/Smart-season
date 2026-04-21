import { useEffect, useState } from 'react'

function App() {
  const [fields, setFields] = useState([])
  const [formData, setFormData] = useState({
    name: '', crop_type: '', planting_date: '', area_size: '', user_id: 1 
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
    try {
      const response = await fetch('http://127.0.0.1:8000/api/fields', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (response.ok) {
        setFormData({ name: '', crop_type: '', planting_date: '', area_size: '', user_id: 1 })
        fetchFields()
      }
    } catch (err) { console.error("Submit error:", err) }
  }

  const handleDelete = async (id) => {
    if (window.confirm("Delete this field record?")) {
      await fetch(`http://127.0.0.1:8000/api/fields/${id}`, { method: 'DELETE' });
      setFields(fields.filter(f => f.id !== id));
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      {/* 1. NAVIGATION BAR */}
      <nav className="bg-green-700 text-white p-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">SmartSeason <span className="font-light text-green-200">| Agent</span></h1>
          <div className="flex items-center gap-4">
            <span className="text-sm bg-green-800 px-3 py-1 rounded-full text-green-100">Agent Afline</span>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 2. FORM SECTION (1 Column) */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 sticky top-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">Register New Field</h3>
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
                  <label className="text-xs font-bold text-gray-500 uppercase">Date</label>
                  <input type="date" className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-green-500 outline-none text-sm" 
                    value={formData.planting_date} onChange={e => setFormData({...formData, planting_date: e.target.value})} required />
                </div>
              </div>
              <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-colors shadow-md">
                Add Field to System
              </button>
            </form>
          </div>
        </div>

        {/* 3. LIST SECTION (2 Columns) */}
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Managed Fields</h3>
            <span className="text-gray-500 text-sm font-medium">{fields.length} Active Records</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map(field => (
              <div key={field.id} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between start mb-2">
                  <h4 className="font-bold text-lg text-green-900">{field.name}</h4>
                  <span className="bg-green-100 text-green-700 text-[10px] px-2 py-1 rounded-full font-bold uppercase">Healthy</span>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>🌾 <span className="font-medium">Crop:</span> {field.crop_type}</p>
                  <p>📏 <span className="font-medium">Area:</span> {field.area_size} Hectares</p>
                  <p>📅 <span className="font-medium">Planted:</span> {field.planting_date}</p>
                </div>
                <div className="mt-4 pt-4 border-t border-gray-50 flex justify-end">
                  <button onClick={() => handleDelete(field.id)} className="text-red-500 hover:text-red-700 text-xs font-bold uppercase tracking-wider">
                    Remove Field
                  </button>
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