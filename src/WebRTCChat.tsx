import { useEffect, useRef, useState } from 'react'

interface Message {
  text: string
  sender: 'me' | 'peer'
  timestamp: Date
}

interface WebRTCChatProps {
  role: 'caller' | 'receiver'
}

function WebRTCChat({ role }: WebRTCChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [offer, setOffer] = useState('')
  const [answer, setAnswer] = useState('')
  const [remoteOffer, setRemoteOffer] = useState('')
  const [remoteAnswer, setRemoteAnswer] = useState('')
  const [connectionStatus, setConnectionStatus] = useState('Not connected')
  
  const peerConnection = useRef<RTCPeerConnection | null>(null)
  const dataChannel = useRef<RTCDataChannel | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    initializePeerConnection()
    
    return () => {
      dataChannel.current?.close()
      peerConnection.current?.close()
    }
  }, [])

  const initializePeerConnection = () => {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
      ]
    })

    pc.onicecandidate = (event) => {
      if (event.candidate === null) {
        // All ICE candidates have been gathered
        if (role === 'caller') {
          setOffer(JSON.stringify(pc.localDescription))
        } else {
          setAnswer(JSON.stringify(pc.localDescription))
        }
      }
    }

    pc.onconnectionstatechange = () => {
      setConnectionStatus(pc.connectionState)
    }

    peerConnection.current = pc

    if (role === 'caller') {
      setupDataChannel(pc)
    } else {
      pc.ondatachannel = (event) => {
        dataChannel.current = event.channel
        setupDataChannelListeners(event.channel)
      }
    }
  }

  const setupDataChannel = (pc: RTCPeerConnection) => {
    const channel = pc.createDataChannel('chat')
    dataChannel.current = channel
    setupDataChannelListeners(channel)
  }

  const setupDataChannelListeners = (channel: RTCDataChannel) => {
    channel.onopen = () => {
      setConnectionStatus('connected')
      addMessage('Connection established!', 'peer')
    }

    channel.onclose = () => {
      setConnectionStatus('disconnected')
    }

    channel.onmessage = (event) => {
      addMessage(event.data, 'peer')
    }
  }

  const addMessage = (text: string, sender: 'me' | 'peer') => {
    setMessages(prev => [...prev, { text, sender, timestamp: new Date() }])
  }

  const createOffer = async () => {
    if (!peerConnection.current) return

    const offer = await peerConnection.current.createOffer()
    await peerConnection.current.setLocalDescription(offer)
  }

  const handleRemoteOffer = async () => {
    if (!peerConnection.current || !remoteOffer) return

    try {
      const offerDesc = JSON.parse(remoteOffer)
      await peerConnection.current.setRemoteDescription(new RTCSessionDescription(offerDesc))
      
      const answer = await peerConnection.current.createAnswer()
      await peerConnection.current.setLocalDescription(answer)
    } catch (error) {
      console.error('Error handling remote offer:', error)
      alert('Invalid offer format')
    }
  }

  const handleRemoteAnswer = async () => {
    if (!peerConnection.current || !remoteAnswer) return

    try {
      const answerDesc = JSON.parse(remoteAnswer)
      await peerConnection.current.setRemoteDescription(new RTCSessionDescription(answerDesc))
    } catch (error) {
      console.error('Error handling remote answer:', error)
      alert('Invalid answer format')
    }
  }

  const sendMessage = () => {
    if (!inputMessage.trim() || !dataChannel.current || dataChannel.current.readyState !== 'open') {
      return
    }

    dataChannel.current.send(inputMessage)
    addMessage(inputMessage, 'me')
    setInputMessage('')
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="chat-container">
      <div className="connection-status">
        Status: <span className={`status-${connectionStatus}`}>{connectionStatus}</span>
      </div>

      {role === 'caller' && (
        <div className="signaling-section">
          <h3>Step 1: Create Offer</h3>
          <button onClick={createOffer}>Create Offer</button>
          
          {offer && (
            <div className="signal-data">
              <h4>Your Offer (send this to receiver):</h4>
              <textarea readOnly value={offer} rows={4} />
              <button onClick={() => navigator.clipboard.writeText(offer)}>Copy Offer</button>
            </div>
          )}

          <h3>Step 2: Paste Answer from Receiver</h3>
          <textarea 
            placeholder="Paste answer from receiver here..."
            value={remoteAnswer}
            onChange={(e) => setRemoteAnswer(e.target.value)}
            rows={4}
          />
          <button onClick={handleRemoteAnswer} disabled={!remoteAnswer}>
            Set Answer
          </button>
        </div>
      )}

      {role === 'receiver' && (
        <div className="signaling-section">
          <h3>Step 1: Paste Offer from Caller</h3>
          <textarea 
            placeholder="Paste offer from caller here..."
            value={remoteOffer}
            onChange={(e) => setRemoteOffer(e.target.value)}
            rows={4}
          />
          <button onClick={handleRemoteOffer} disabled={!remoteOffer}>
            Process Offer
          </button>

          {answer && (
            <div className="signal-data">
              <h4>Your Answer (send this to caller):</h4>
              <textarea readOnly value={answer} rows={4} />
              <button onClick={() => navigator.clipboard.writeText(answer)}>Copy Answer</button>
            </div>
          )}
        </div>
      )}

      <div className="chat-section">
        <div className="messages">
          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.sender}`}>
              <div className="message-text">{msg.text}</div>
              <div className="message-time">
                {msg.timestamp.toLocaleTimeString()}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-section">
          <input
            type="text"
            placeholder="Type a message..."
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={connectionStatus !== 'connected'}
          />
          <button 
            onClick={sendMessage}
            disabled={connectionStatus !== 'connected' || !inputMessage.trim()}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}

export default WebRTCChat
