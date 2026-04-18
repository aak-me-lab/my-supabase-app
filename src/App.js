import { useEffect, useId, useState } from 'react';
import { supabase } from './lib/supabase';
import './App.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState('');
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState('login');

  async function signUp() {
    const { data, error } = await supabase.auth.signUp({ email, password })

    if (error) {
      alert("Server error please try again");
    } else {
      alert("Sign up successful! Please log in");
    }
  }

  async function signIn() {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      alert("Error signing in try again later")
    } else if (data.session) {
      setEmail('')
      setPassword('')
      alert("Login successful")
    }
  }

  async function fetchTodos(userId) {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', userId)

    if (error) {
      console.error(error);
    } else {
      setTodos(data);
    }
  }

  // Effect 1: Auth listener (runs once)
  useEffect(() => {
    async function getInitialSession() {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.error(error);
      }
      if (data.session) {
        setUser(data.session.user);
      }
    }

    getInitialSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("Auth event:", event);
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Effect 2: Fetch todos when user changes (runs when user logs in/out)
  useEffect(() => {
    if (user) {
      setLoading(true);
      fetchTodos(user.id).finally(() => setLoading(false));
    } else {
      setTodos([]);
      setLoading(false);
    }
  }, [user]);

  async function addTodo() {
    if (!newTask.trim()) return;
    if (!user) {
      console.error("No user logged in")
      return;
    }

    const { data, error } = await supabase
      .from('todos')
      .insert([{ task: newTask, is_complete: false, user_id: user.id }])
      .select();

    if (error) {
      console.error(error);
    } else {
      setTodos([...todos, data[0]]);
      setNewTask('')
    }
  }

  async function deleteTodo(id) {
    const confirmDelete = window.confirm("Do you want to delete this task")

    if (!confirmDelete) {
      return;
    }

    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id)

    if (error) {
      console.error(error)
    } else {
      setTodos(todos.filter(todo => todo.id !== id))
    }
  }

  async function toggleComplete([id, is_complete]) {
    const updatedStatus = !is_complete

    const { error } = await supabase
      .from('todos')
      .update({ is_complete: updatedStatus })
      .eq('id', id)

    if (error) {
      console.error(error)
    } else {
      setTodos(todos.map(todo =>
        todo.id === id
          ? { ...todo, is_complete: updatedStatus }
          : todo
      ))
    }
  }


  return (
    <div className="App">
      <header className="App-header">
        {!user ? (
          <div>
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            ></input>
            <input
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            ></input>
            <button onClick={authMode === 'login' ? signIn : signUp}>
              {authMode === "login" ? "Login" : "Signup"}
            </button>
            <p>
              {authMode === 'login' ? "Don't have an account?" : "Already have an account"}
              <span onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>
                {authMode === 'login' ? 'signup' : 'Login'}
              </span>
            </p>
          </div>
        ) : (
          <>
            <h1>My Todos</h1>
            <div>
              <input
                type='text'
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder='Enter a new task'
              />
              <button onClick={addTodo}>Add Todo</button>
            </div>
            {loading ? (
              <p>Loading...</p>
            ) : (
              <ul>
                {todos.map((todo) => (
                  <li key={todo.id}>
                    <span className={todo.is_complete ? 'completed' : ''}>
                      {todo.task} - {todo.is_complete ? 'Done' : 'Pending'}
                    </span>
                    <button onClick={() => toggleComplete([todo.id, todo.is_complete])}>
                      {todo.is_complete ? 'Undo' : 'Complete'}
                    </button>
                    <button onClick={() => deleteTodo(todo.id)}>Delete</button>
                  </li>
                ))}
              </ul>
            )}
            <button onClick={async () => await supabase.auth.signOut()}>Logout</button>
          </>
        )}
      </header>
    </div>
  );
}

export default App;