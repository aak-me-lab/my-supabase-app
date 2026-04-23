import TodoItem from './TodoItem';

function TodoList({ todos, loading, toggleComplete, deleteTodo }) {
  if (loading) {
    return <p className="loading-text">Turning Pages</p>;
  }

  return (
    <ul>
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          toggleComplete={toggleComplete}
          deleteTodo={deleteTodo}
        />
      ))}
    </ul>
  );
}

export default TodoList;