// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { createUserWithEmailAndPassword, getAuth, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { getFirestore, setDoc,doc, getDocs, where, query, collection } from "firebase/firestore";
import { toast } from "react-toastify";

const firebaseConfig = {
  apiKey: "AIzaSyBXMVjVguKf2CuRssa9hV7uUA5X3SQStWo",
  authDomain: "chat-app2-6052f.firebaseapp.com",
  projectId: "chat-app2-6052f",
  storageBucket: "chat-app2-6052f.firebasestorage.app",
  messagingSenderId: "782234230846",
  appId: "1:782234230846:web:da399c9b0495994be0316f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth=getAuth(app);
const db=getFirestore(app);

const signup = async(username,email,password)=>{
    try{
        const res = await createUserWithEmailAndPassword(auth,email,password)
        const user = res.user;
        await setDoc(doc(db,"users",user.uid),{
            id:user.uid,
            username:username.toLowerCase(),
            email,
            name:"",
            avatar:"",
            bio:"Hey,There i am using chat app",
            lastSeen:Date.now()
        })
        await setDoc(doc(db,"chats",user.uid),{
            chatsData:[]
        })
    }catch(error){
        console.error(error)
        toast.error(error.code.split('/')[1].split('-').join(""));

    }
}

const Login=async(email,password)=>{
    try {
        await signInWithEmailAndPassword(auth,email,password)
    } catch (error) {
        console.error(error);
        toast.error(error.code.split('/')[1].split('-').join(""));
    }
}

const logout =async()=>{
    try {
       await  signOut(auth)
    } catch (error) {
        toast.error(error.code.split('/')[1].split('-').join(""));
    }
}

const resetPass = async (email) => {
  if (!email) {
    toast.error('Enter your email');
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    toast.success('Reset Email Sent');
  } catch (error) {
    console.error(error);
    toast.error(error.message);
  }
};

export{signup,Login,logout,auth,db,resetPass}