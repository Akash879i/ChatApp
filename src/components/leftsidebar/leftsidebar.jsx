import React, { useContext, useEffect, useRef, useState } from 'react';
import assets from '../../assets/assets';
import clsx from 'clsx';
import './leftsidebar.css';
import { useNavigate } from 'react-router-dom';
import { logout, db } from '../../config/firebase';
import {
  arrayUnion,
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  where,
  serverTimestamp,
  updateDoc,
  getDoc,
} from 'firebase/firestore';
import { AppContext } from '../../context/AppContext';
import { toast } from 'react-toastify';
const generateChatId = (id1, id2) => {
  return [id1, id2].sort().join('_');
};

const Sidebar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [restoredChatId, setRestoredChatId] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
    const previewRef = useRef();
  const {
    userData,
    chatData,
    setChatUser,
    setMessageId,
    messageId,
    chatVisible,
    setChatVisible,
  } = useContext(AppContext);

  const inputHandler = async (e) => {
    try {
      const input = e.target.value.trim().toLowerCase();
      if (input) {
        setShowSearch(true);
        const userRef = collection(db, 'users');
        const q = query(userRef, where('username', '==', input));
        const querySnap = await getDocs(q);

        if (!querySnap.empty && querySnap.docs[0].data().id !== userData.id) {
          const searchedUser = querySnap.docs[0].data();
          const userExists = chatData.some((chat) => chat.rId === searchedUser.id);
          if (!userExists) {
            setUser(searchedUser);
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } else {
        setShowSearch(false);
        setUser(null);
      }
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  const addChat = async () => {
  if (!user) return;

  try {
    const chatId = generateChatId(userData.id, user.id);
    const messageDocRef = doc(db, 'messages', chatId);
    const messageDocSnap = await getDoc(messageDocRef);

    if (!messageDocSnap.exists()) {
      await setDoc(messageDocRef, {
        createAt: serverTimestamp(),
        messages: [],
      });
    }

    const chatPayloadForUser = {
      messageId: chatId,
      lastMessage: '',
      rId: user.id,
      updatedAt: Date.now(),
      messageSeen: true,
      userData: user,
    };

    const chatPayloadForOther = {
      messageId: chatId,
      lastMessage: '',
      rId: userData.id,
      updatedAt: Date.now(),
      messageSeen: true,
      userData: userData,
    };

    const updateUserChats = async (id, payload) => {
      const userChatsRef = doc(db, 'chats', id);
      const userChatsSnap = await getDoc(userChatsRef);
      let updatedChats = [];

      if (userChatsSnap.exists()) {
        const data = userChatsSnap.data();
        const chatIndex = data.chatsData.findIndex((c) => c.messageId === chatId);

        if (chatIndex !== -1) {
          updatedChats = [...data.chatsData];
          updatedChats[chatIndex] = payload;
        } else {
          updatedChats = [...data.chatsData, payload];
        }
      } else {
        updatedChats = [payload];
      }

      await setDoc(userChatsRef, { chatsData: updatedChats });
    };

    await updateUserChats(user.id, chatPayloadForOther);
    await updateUserChats(userData.id, chatPayloadForUser);

    toast.success('Chat added or restored successfully');
    setUser(null);
    setShowSearch(false);
  } catch (error) {
    toast.error(error.message);
    console.error('Add chat error:', error);
  }
};


  const setChat = async (item) => {
    try {
      setMessageId(item.messageId);
      setChatUser(item);
      const userChatsRef = doc(db, 'chats', userData.id);
      const userChatsSnapshot = await getDoc(userChatsRef);
      const userChatsData = userChatsSnapshot.data();
      const chatIndex = userChatsData.chatsData.findIndex((c) => c.messageId === item.messageId);
      userChatsData.chatsData[chatIndex].messageSeen = true;

      await updateDoc(userChatsRef, {
        chatsData: userChatsData.chatsData,
      });
      setChatVisible(true);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const deleteChat = async (messageIdToDelete) => {
    try {
      const userChatsRef = doc(db, 'chats', userData.id);
      const userChatsSnapshot = await getDoc(userChatsRef);

      if (userChatsSnapshot.exists()) {
        const userChatData = userChatsSnapshot.data();
        const updatedChats = userChatData.chatsData.filter(
          (chat) => chat.messageId !== messageIdToDelete
        );

        await updateDoc(userChatsRef, {
          chatsData: updatedChats,
        });

        toast.success('Chat deleted successfully');
      }
    } catch (error) {
      toast.error('Failed to delete chat');
      console.error(error);
    }
  };

   useEffect(() => {
      const handleClickOutside = (e) => {
        if (previewRef.current && !previewRef.current.contains(e.target)) {
          setPreviewImage(null);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

 const handleImageClick = (url) => {
    setPreviewImage(url);
  };

  const handleprofile = () => {
    navigate('/profile');
  };

  return (
    <div
      className={clsx(
        'ls w-[260px] bg-blue-950 md:h-[75vh] text-white flex flex-col',
        chatVisible && 'hidden sm:block'
      )}
    >
      
      {/* Top Navigation */}
      <div className="p-5 border-b border-blue-800">
        <div className="flex justify-between items-center">
          <img src={assets.logo} alt="Logo" className="w-44 h-14" />
          <img
            src={assets.menu_icon}
            alt="Menu"
            className="w-5 h-5 cursor-pointer"
            onClick={() => setShowProfile(!showProfile)}
          />
        </div>
      </div>

      {/* Profile Dropdown */}
      <div
        className={clsx(
          'relative transition-all duration-300 overflow-hidden',
          showProfile ? 'max-h-40 opacity-100 p-4 border-b border-blue-800' : 'max-h-0 opacity-0'
        )}
      >
        <div className="flex items-center gap-3" onClick={handleprofile}>
          <img
            src={userData.avatar || assets.profile_img}
            alt="Profile"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <p className="font-semibold">{userData.name}</p>
            <p className="text-gray-300 text-sm">{userData.email}</p>
          </div>
          <button className="absolute right-2 md:hidden" onClick={() => logout()}>
            Logout
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-4 py-3">
        <div className="bg-blue-900 flex items-center gap-2 px-3 py-2 rounded-md">
          <img src={assets.search_icon} alt="Search" className="w-5 h-5" />
          <input
            onChange={inputHandler}
            type="text"
            placeholder="Search here..."
            className="bg-transparent w-full text-sm placeholder-gray-300 outline-none"
          />
        </div>
      </div>

      {/* Friends List */}
      <div className="hide-scrollbar flex flex-col overflow-y-scroll" style={{ height: '55%' }}>
        {showSearch && user ? (
          <div
            onClick={addChat}
            className="friend add-user flex items-center gap-3 px-4 py-3 hover:bg-green-500 cursor-pointer"
          >
            <img src={user.avatar} alt="Avatar" className="w-10 h-10 rounded-full object-cover" />
            <div>
                <p className="font-medium">{user.name}</p>
              </div>
          </div>
        ) : (
          chatData.map((item, index) => (
            <div
              key={index}
              className={`flex items-center gap-3 px-4 py-3 hover:bg-blue-900 cursor-pointer ${item.messageSeen || item.messageId === messageId ? "" : "border1"}`}
            >
              <img
                src={item.userData?.avatar}
                alt="Friend"
                onClick={() => handleImageClick(item.userData?.avatar)}
                className="w-10 h-10 rounded-full object-cover"
              />

              <div className="flex-1"  
              onClick={() => setChat(item)}
              >
                <p className="font-medium">{item.userData?.name}</p>
                <span className="text-sm text-gray-300">{item.lastMessage}</span>
              </div>
              <div className="ml-auto flex gap-2 items-center">
                <img
                  src={assets.delete_icon}
                  alt="Delete"
                  className="w-4 h-4 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteChat(item.messageId);
                  }}
                />
              </div>
            </div>
          ))
        )}
      </div>
       {previewImage && (
        <div
          ref={previewRef}
          className="absolute top-10 left-1/2 transform -translate-x-1/2 bg-white p-2 rounded-lg shadow-lg z-40"
        >
          <img
            src={previewImage}
            alt="Preview"
            className="max-w-[300px] max-h-[300px] rounded-md"
          />
        </div>
      )}
    </div>
  );
};

export default Sidebar;