import React, { useContext, useEffect, useState, useRef } from 'react';
import assets from '../../assets/assets';
import './rightsidebar.css';
import { logout } from '../../config/firebase';
import { AppContext } from '../../context/AppContext';

const RightSidebar = () => {
  const { chatUser, messages } = useContext(AppContext);
  const [msgImages, setMsgImages] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  const previewRef = useRef();

  useEffect(() => {
    const tempvar = messages.filter(msg => msg.image).map(msg => msg.image);
    setMsgImages(tempvar);
  }, [messages]);

  // Close preview if clicked outside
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

  return chatUser ? (
    <div className='rs hide-scrollbar relative'>
      <div className='rs-profile'>
        <img
          className='w-40 cursor-pointer rounded-full'
          src={chatUser.userData.avatar}
          alt="avatar"
          onClick={() => handleImageClick(chatUser.userData.avatar)}
        />
        <h3>
          {chatUser.userData.name}
          {Date.now() - chatUser.userData.lastSeen <= 70000 ? (
            <img className='dot' src={assets.green_dot} alt="online" />
          ) : null}
        </h3>
        <p>{chatUser.userData.bio}</p>
      </div>
      <hr />
      <div className='rs-media'>
        <p>Media</p>
        <div className='hide-scrollbar'>
          {msgImages.map((url, index) => (
            <img
              key={index}
              src={url}
              alt={`media-${index}`}
              className='cursor-pointer'
              onClick={() => handleImageClick(url)}
            />
          ))}
        </div>
      </div>
      <button onClick={logout}>Logout</button>

      {/* 🖼 Floating Avatar Preview */}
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
  ) : (
    <div className='rs hide-scrollbar'>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

export default RightSidebar;