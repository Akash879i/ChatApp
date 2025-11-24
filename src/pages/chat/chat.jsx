import React, { useContext, useEffect, useState } from 'react'
import './chat.css'
import Chatbox from '../../components/chatbox/chatbox'
import Leftsidebar from '../../components/leftsidebar/leftsidebar'
import Rightsidebar from '../../components/rightsidebar/rightsidebar'
import { AppContext } from '../../context/AppContext'

const Chat = () => {
  const { chatData, userData } = useContext(AppContext)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (chatData && userData) {
      setLoading(false)
    }
  }, [chatData, userData])

  return (
    <div className='chat'>
      {loading ? (
        <p className='loading'>Loading chat...</p>
      ) : (
        <div className='chat-container overflow-hidden'>
          <Leftsidebar />
          <Chatbox userData={userData} />
          <Rightsidebar />
        </div>
      )}
    </div>
  )
}

export default Chat
