import React, { useContext, useEffect, useState } from 'react';
import assets from '../../assets/assets';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../../config/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { uploadToCloudinary } from "../../utils/uploadImage";
import { AppContext } from '../../context/AppContext';

const ProfileDetail = () => {
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [uid, setUid] = useState('');
  const [prevImage, setPrevImage] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUserData } = useContext(AppContext);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUid(user.uid);
        try {
          const docRef = doc(db, 'users', user.uid);
          const snap = await getDoc(docRef);
          const data = snap.data();
          if (data) {
            setName(data.name || '');
            setBio(data.bio || '');
            setPrevImage(data.avatar || '');
          }
        } catch (error) {
          console.error("Failed to fetch user data:", error);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const profileUpdate = async (e) => {
    e.preventDefault();
    if (!uid) {
      toast.error("User not authenticated.");
      return;
    }

    setLoading(true);
    try {
      const docRef = doc(db, 'users', uid);
      let imgUrl = prevImage;

      if (image) {
        imgUrl = await uploadToCloudinary(image);
        setPrevImage(imgUrl);
      }

      const updatePayload = {
        name: name.trim(),
        bio: bio.trim()
      };

      if (imgUrl) updatePayload.avatar = imgUrl;

      await updateDoc(docRef, updatePayload);

      const updatedSnap = await getDoc(docRef);
      setUserData(updatedSnap.data());

      toast.success("Profile updated successfully!");
      navigate('/chat');
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const avatarPreview = image
    ? URL.createObjectURL(image)
    : prevImage || assets.avatar_icon;

  return (
    <div className="w-full h-screen bg-cover bg-center flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-lg p-8 flex items-center gap-10 max-w-3xl w-full">
        <form onSubmit={profileUpdate} className="flex flex-col gap-4 w-full">
          <h2 className="text-xl font-semibold text-gray-800">Profile Details</h2>

          {/* Upload Profile */}
          <label className="flex items-center gap-3 cursor-pointer text-gray-600" htmlFor="avatar">
            <input
              onChange={(e) => setImage(e.target.files[0])}
              type="file"
              className="hidden"
              accept="image/*"
              id="avatar"
            />
            <img
              src={avatarPreview}
              alt="upload profile"
              className="w-10 h-10 rounded-full object-cover"
            />
            <span className="text-sm">Upload profile image</span>
          </label>

          <input
            type="text"
            placeholder="Your name"
            value={name}
            required
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-4 py-2 border rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
            placeholder="Your bio"
          />

          <button
            type="submit"
            disabled={loading}
            className={`bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
        </form>

        <div className="hidden sm:block">
          <img
            src={avatarPreview}
            alt="Profile Preview"
            className="w-40 h-40 rounded-full border-2 border-gray-300"
          />
        </div>
      </div>
    </div>
  );
};

export default ProfileDetail;