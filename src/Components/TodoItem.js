function TodoItem({ todo, toggleComplete, deleteTodo}) {
  return (
    <li>
      <span className={todo.is_complete ? 'completed' : ''}>
        {todo.task} - {todo.is_complete ? 'Done' : 'Pending'}
      </span>
      <button onClick={() => toggleComplete([todo.id, todo.is_complete])}>
        {todo.is_complete ? 'Undo' : 'Complete'}
      </button>
      <button onClick={() => deleteTodo(todo.id)}>Delete</button>
    </li>
  )
}

export default TodoItem;