import { useState } from "react";

export default function App() {
  const company = window.location.hostname.split('.')[0]
  const [email,setEmail] = useState('')
  const [passWord,setPassword] = useState('')
  return (
   <div>
  <h1>Sign in to {company}</h1>
  <form>
        <label htmlFor="email">Email</label>
        <input 
         id="email"
         type="email"
         value={email}
         onChange={e => setEmail(e.target.value)}
         />
        <label htmlFor="password">Password</label>
        <input 
        id="password" 
        type="password"
        value={passWord}
        onChange={e => setPassword(e.target.value)} 
        />
        <button type="button">Sign in</button>
      </form>
      <p>Typed email: {email}</p>
    </div>
);
}