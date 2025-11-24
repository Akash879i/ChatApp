import React, { useContext, useEffect, useRef, useState } from 'react';
import assets from '../../assets/assets';
import { AppContext } from '../../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../../config/firebase';
import './chatbox.css';
import clsx from 'clsx';
import {
  arrayUnion,
  doc,
  updateDoc,
  getDoc,
  onSnapshot,
} from 'firebase/firestore';
import { toast } from 'react-toastify';

const ChatBox = () => {
  const messageContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  const {
    userData,
    messageId,
    chatUser,
    messages,
    setMessages,
    chatVisible,
    setChatVisible,
  } = useContext(AppContext);

  const [input, setInput] = useState('');
  const [image, setImage] = useState(null);
  const [selectedMsg, setSelectedMsg] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const scrollToBottom = () => {
    const container = messageContainerRef.current;
    if (!container) return;
    const threshold = 100;
    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
    if (isNearBottom) {
      container.scrollTop = container.scrollHeight;
    }
  };

  const sendMessage = async () => {
    if ((!input && !image) || !messageId) return;

    if (input.startsWith('/')) {
      const command = input.trim().toLowerCase();
      switch (command) {
        case '/logout':
          await auth.signOut();
          toast.info('Logging out...');
          navigate('/');
          break;
        case '/profile':
          toast.info('Opening your profile...');
          navigate('/profile');
          break;
        case '/help':
          toast.info('Commands: /logout, /profile, /help');
          break;
        default:
          toast.warn('Unknown command. Try /help');
      }
      setInput('');
      return;
    }

    try {
      if (isEditing && selectedMsg) {
        const updatedMessages = messages.map((m) =>
          m === selectedMsg ? { ...m, text: input } : m
        );
        await updateDoc(doc(db, 'messages', messageId), {
          messages: updatedMessages,
        });
        setIsEditing(false);
        setSelectedMsg(null);
        setInput('');
        return;
      }

      const newMessage = {
        sId: userData.id,
        text: input,
        createdAt: new Date(),
      };

      if (image) {
        newMessage.image = URL.createObjectURL(image);
      }

      await updateDoc(doc(db, 'messages', messageId), {
        messages: arrayUnion(newMessage),
      });

      const userIDs = [chatUser.rId, userData.id];
      userIDs.forEach(async (id) => {
        const userChatsRef = doc(db, 'chats', id);
        const userChatsSnapshot = await getDoc(userChatsRef);
        if (userChatsSnapshot.exists()) {
          const userChatData = userChatsSnapshot.data();
          const chatIndex = userChatData.chatsData.findIndex(
            (c) => c.messageId === messageId
          );
          if (chatIndex !== -1) {
            userChatData.chatsData[chatIndex].lastMessage = input.slice(0, 30);
            userChatData.chatsData[chatIndex].updatedAt = Date.now();
            if (userChatData.chatsData[chatIndex].rId === userData.id) {
              userChatData.chatsData[chatIndex].messageSeen = false;
            }
            await updateDoc(userChatsRef, {
              chatsData: userChatData.chatsData,
            });
          }
        }
      });

      setInput('');
      setImage(null);
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (messageId) {
      const unsub = onSnapshot(doc(db, 'messages', messageId), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          const sortedMessages = [...(data.messages || [])].sort(
            (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
          );
          setMessages(sortedMessages);
        }
      });
      return () => unsub();
    }
  }, [messageId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const convertTimestamp = (timestamp) => {
    let date = timestamp.toDate();
    const hour = date.getHours();
    const minute = date.getMinutes();
    return hour > 12
      ? `${hour - 12}:${minute} PM`
      : `${hour}:${minute} AM`;
  };

  const clearChat = async () => {
    if (!messageId) return;
    try {
      await updateDoc(doc(db, 'messages', messageId), {
        messages: [],
      });
      toast.success('Chat cleared!');
    } catch (err) {
      toast.error('Failed to clear chat');
    }
  };

  const deleteMessage = async () => {
    if (!selectedMsg || selectedMsg.sId !== userData.id) return;
    const updatedMessages = messages.filter((m) => m !== selectedMsg);
    await updateDoc(doc(db, 'messages', messageId), {
      messages: updatedMessages,
    });
    toast.success('Message deleted');
    setSelectedMsg(null);
  };

  return chatUser ? (
    <div className={`relative h-screen md:h-[75vh] flex flex-col w-full bg-white shadow-md overflow-hidden mb-44 ${chatVisible ? '' : 'hidden'}`}>
      {/* Header */}
      <div className="bg-blue-950 relative text-white p-4 flex items-center gap-4">
        <img src={chatUser.userData.avatar} alt="User" className="w-10 h-10 rounded-full object-cover" />
        <div>
          <div className="flex items-center gap-2">
            <p className="font-semibold m-0">{chatUser.userData.name}</p>
            {Date.now() - chatUser.userData.lastSeen <= 70000 && (
              <img className="dot" src={assets.green_dot} alt="online" />
            )}
          </div>
          {Date.now() - chatUser.userData.lastSeen <= 70000 && (
            <span className="text-sm text-gray-300">Online</span>
          )}
        </div>
        <button
          className="absolute right-16 bg-red-600 text-white px-3 py-1 rounded text-sm"
          onClick={clearChat}
        >
          Clear Chat
        </button>
        <img className="absolute sm:hidden md:hidden right-3.5 w-6" onClick={() => setChatVisible(false)} src={assets.arrow_icon} alt="" />
      </div>

      {/* Messages */}
      <div ref={messageContainerRef} className="flex-1 p-4 pb-14 space-y-4 hide-scrollbar overflow-y-scroll bg-gray-100">
        {messages.map((msg, index) => {
          const isOwn = msg.sId === userData.id;
          const isSelected = selectedMsg === msg;

          return (
            <div
              key={index}
              className={clsx("flex items-start gap-2", {
                "justify-end": isOwn,
                "bg-yellow-100 rounded-md p-1": isSelected,
              })}
              onPointerDown={() => {
                if (isOwn) {
                  setTimeout(() => setSelectedMsg(msg), 600);
                }
              }}
              onPointerUp={() => {
                setTimeout(() => setSelectedMsg(null), 1000);
              }}
            >
              {!isOwn && (
                <img src={chatUser.userData.avatar} className="w-8 h-8 rounded-full" alt="User" />
              )}
              <div className="flex flex-col max-w-[70%]">
                {msg.image && (
                  <img src={msg.image} alt="received" className="w-40 rounded-lg mb-1" />
                )}
                <div className={clsx("px-3 p-1 rounded-md shadow text-sm", {
                  "bg-white text-black": !isOwn,
                  "bg-blue-600 text-white": isOwn,
                })}>
                  {msg.text}
                </div>
                <span className="text-[10px] text-gray-500 mt-1">{convertTimestamp(msg.createdAt)}</span>

                {isSelected && isOwn && (
                  <div className="flex gap-2 mt-1">
                    <button
                      className="text-xs text-blue-600"
                      onClick={() => {
                        setInput(msg.text);
                        setIsEditing(true);
                      }}
                    >
                                           Edit
                    </button>
                    <button
                      className="text-xs text-red-600"
                      onClick={deleteMessage}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
              {isOwn && (
                <img src={userData.avatar} className="w-8 h-8 rounded-full" alt="You" />
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="absolute bottom-0 w-full bg-white p-4 border-t flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isEditing ? 'Edit your message...' : 'Type a message...'}
          className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
          className="hidden"
          id="image-upload"
        />
        <label htmlFor="image-upload" className="cursor-pointer">
          <img src={assets.image_icon} alt="Upload" className="w-6 h-6" />
        </label>
        <button
          onClick={sendMessage}
          className="bg-blue-600 text-white px-4 py-2 rounded-full hover:bg-blue-700"
        >
          {isEditing ? 'Update' : 'Send'}
        </button>
      </div>
    </div>
  ) : null;
};

export default ChatBox;