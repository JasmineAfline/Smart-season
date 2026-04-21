import { useEffect, useState } from 'react'

function App() {
  const [fields, setFields] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    // This is the "Phone Call" to your Laravel Backend
    fetch('http://127.0.0.1:8000/api/fields')
      .then(response => {
        if (!response.ok) throw new Error('Network response was not ok')
        return response.json()
      })
      .then(data => {
        console.log("Data received from Laravel:", data)
        setFields(data)
      })
      .catch(err => {
        console.error("Connection Error:", err)
        setError(err.message)
      })
  }, [])

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>SmartSeason Farm Dashboard</h1>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      
      <p>Connection Status: {error ? '❌ Failed' : '✅ Connected to Backend'}</p>
      
      <h3>Fields List:</h3>
      {fields.length === 0 ? (
        <p>No fields found. (This is normal, our database is empty!)</p>
      ) : (
        <ul>
          {fields.map(field => <li key={field.id}>{field.name}</li>)}
        </ul>
      )}
    </div>
  )
}

export default App