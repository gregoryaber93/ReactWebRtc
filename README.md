# WebRTC Text Chat with React & TypeScript

A simple peer-to-peer text chat application using WebRTC, React, and TypeScript.

## Features

- Peer-to-peer text messaging using WebRTC Data Channels
- No server required for messaging (only STUN servers for connection setup)
- Manual signaling using copy/paste (SDP offer/answer exchange)
- Real-time connection status
- Clean and modern UI

## Getting Started

### Installation

```bash
npm install
```

### Running the Application

```bash
npm run dev
```

The application will start on `http://localhost:5173`

## How to Use

### Setting Up a Connection

1. **Open two browser windows/tabs** (or share the link with someone else)

2. **In the first window (Caller):**
   - Click "Create Connection (Caller)"
   - Click "Create Offer" button
   - Copy the generated offer text

3. **In the second window (Receiver):**
   - Click "Join Connection (Receiver)"
   - Paste the offer from the caller
   - Click "Process Offer"
   - Copy the generated answer text

4. **Back in the first window (Caller):**
   - Paste the answer from the receiver
   - Click "Set Answer"

5. **Connection established!** You can now send text messages between both peers.

## How It Works

- **WebRTC Data Channel**: Used for sending text messages directly between peers
- **STUN Servers**: Google's public STUN servers help establish the peer connection
- **Manual Signaling**: The offer/answer exchange is done manually via copy/paste (in production, you'd use a signaling server)

## Technologies Used

- React 18
- TypeScript
- Vite
- WebRTC API

## Notes

- This is a simplified example for learning purposes
- In production, you would typically use a signaling server (WebSocket) to exchange offers/answers automatically
- The connection works best when both peers are on the same network or have favorable NAT configurations
- TURN servers may be needed for connections behind restrictive firewalls

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.
