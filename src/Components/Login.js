function Login({authMode, setAuthMode, email, setEmail, password, setPassword, signIn, signUp}) {
  return (
    <div>
      <input 
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      ></input>
      <input 
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      ></input>
      <button onClick={authMode === 'login' ? signIn : signUp}>
        {authMode === 'login' ? 'Login' : 'SignUp'}
      </button>
      <p>
        {authMode === 'login' ? "Don't have an account?" : "Already have an account?"}
        <span onClick={() => setAuthMode(authMode === 'login' ? 'signUp' : 'login' )}>{authMode === 'login' ? 'Sign Up' : 'Login'}
        </span>
      </p>
    </div>
  )
}

export default Login;