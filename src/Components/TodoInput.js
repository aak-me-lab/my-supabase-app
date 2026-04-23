function TodoInput ({newTask, setNewTask, addTodo}) {
  return (
    <div>
      <input 
      type="text"
      value={newTask}
      onChange={(e) => setNewTask(e.target.value)}
      placeholder="Enter a new task" 
      />
      <button onClick={addTodo}> Add Todo</button>
    </div>
  )
}

export default TodoInput