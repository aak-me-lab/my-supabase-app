import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import './App.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState('')

  useEffect(() => {
    async function fetchTodos() {
      const { data, error } = await supabase
        .from('todos')
        .select('*');
      
      if (error) {
        console.error(error);
      } else {
        setTodos(data);
      }
      setLoading(false);
    }
    
    fetchTodos();
  }, []);

  async function addTodo() {
    if(!newTask.trim()) return;

    const {data, error} = await supabase
      .from('todos')
      .insert([{ task: newTask, is_complete: false }])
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

    const {error} = await supabase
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

    const {data, error} = await supabase
      .from('todos')
      .update({is_complete: updatedStatus})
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
                {todo.task} - {todo.is_complete ? 'Done' : 'Pending'}
                <button onClick={() => 
                  toggleComplete([todo.id, todo.is_complete])
                  }>
                  {todo.is_complete? 'Undo' : 'Complete'}
                </button>
                <button onClick={() => 
                  deleteTodo(todo.id)
                }>Delete</button> 
              </li>
            ))}
          </ul>
        )}
      </header>
    </div>
  );
}

export default App;