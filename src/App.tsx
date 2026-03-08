import { useState } from 'react'
import WebRTCChat from './WebRTCChat'

function App() {
  const [role, setRole] = useState<'caller' | 'receiver' | null>(null)

  if (!role) {
    return (
      <div className="container">
        <h1>WebRTC Text Chat</h1>
        <div className="role-selection">
          <p>Choose your role to start:</p>
          <button onClick={() => setRole('caller')}>Create Connection (Caller)</button>
          <button onClick={() => setRole('receiver')}>Join Connection (Receiver)</button>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>WebRTC Text Chat - {role === 'caller' ? 'Caller' : 'Receiver'}</h1>
      <button className="reset-btn" onClick={() => setRole(null)}>Reset</button>
      <WebRTCChat role={role} />
    </div>
  )
}

export default App
