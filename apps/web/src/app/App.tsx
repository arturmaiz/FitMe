import { useEffect, useState } from 'react';

import { supabase } from '@/shared/api/supabaseClient';

type Todo = { id: number; name: string };

export function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function getTodos() {
      const { data, error } = await supabase.from('todos').select();
      if (error) {
        setError(error.message);
        return;
      }
      setTodos(data ?? []);
    }

    void getTodos();
  }, []);

  if (error) return <p role="alert">Supabase error: {error}</p>;

  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id}>{todo.name}</li>
      ))}
    </ul>
  );
}
