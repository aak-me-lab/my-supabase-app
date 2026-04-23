import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import Login from './Components/Login';
import TodoInput from './Components/TodoInput';
import TodoList from './Components/TodoList';
import LogoutButton from './Components/LogoutButton'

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
        <Login
          authMode={authMode}
          setAuthMode={setAuthMode}
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          signIn={signIn}
          signUp={signUp}
        />
      ) : (
        <>
          <h1>My Todos</h1>
          <TodoInput
            newTask={newTask}
            setNewTask={setNewTask}
            addTodo={addTodo}
          />
          <TodoList
            todos={todos}
            loading={loading}
            toggleComplete={toggleComplete}
            deleteTodo={deleteTodo}
          />
          <LogoutButton />
        </>
      )}
    </header>
  </div>
  );
}

export default App;