import React, { useState } from 'react'
import './login.css'
import assets from'../../assets/assets'
import { signup,Login,resetPass } from '../../config/firebase'
import { useNavigate } from 'react-router-dom'

const login = () => {
  const navigate=useNavigate();
const [currentState,setCurrentState]=useState("Sign Up")
const[username,setUserName]=useState("");
const[email,setEmail]=useState("");
const[password,setPassword]=useState("");

const onSubmitHandler=(event)=>{
    event.preventDefault();
    if(currentState==="Sign Up"){
      signup(username,email,password);
      navigate("/profile")
    }
    else{
      Login(email,password)
      navigate("/chat")
    }
}

  return (
    <div className="login ">
      <img src={assets.logo_big} alt="" className='logo'/>
      <form onSubmit={onSubmitHandler} action="" className='login-form bg-white '>
      <h2 className='text-3xl'>{currentState}</h2>
      {currentState==="Sign Up"?<input onChange={(e)=>setUserName(e.target.value)} value={username} type="text" placeholder='username' className='form-input' require />:null}
      <input onChange={(e)=>setEmail(e.target.value)} value={email} type="email" placeholder='Email address' className='form-input' require />
      <input  onChange={(e)=>setPassword(e.target.value)} value={password} type="password" placeholder='password' className='form-input' require />
      <button type='submit' className=''>{currentState}</button>
      <div className='login-term flex'>
        <input type="checkbox" />
        <p>Agree to the term of use & privacy policy.</p>
      </div>
      <div className='login-forgot'>
        {currentState==="Sign Up"?<p className='login-toggle'>Already have an account <span className='text-blue-500 hover:underline ' onClick={()=>{setCurrentState("Sign In")}}>click here</span></p>:<p className='login-toggle'>Create an account <span className='text-blue-500 hover:underline ' onClick={()=>{setCurrentState("Sign Up")}}>click here</span></p>}
        {currentState === "Sign In"?<p className='login-toggle'>Forgot Password <span className='text-blue-500 hover:underline ' onClick={()=>resetPass(email)}>reset here</span></p>:null}
        {currentState === "Sign In"?<p className='login-toggle'>In case of not receiving email Check spam folder</p>:null}
      </div>
      </form>
    </div>
  )
}

export default login

