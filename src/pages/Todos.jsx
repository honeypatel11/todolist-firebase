import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addTodo, deleteTodo, fetchTodo, updateTodo } from "../features/todos/todoSlice";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import { toast } from "react-toastify";
import { Check } from "lucide-react";

const Todos = () => {
  const [input, setInput] = useState({ task: "", priority: "" });
  const [isEdit, setIsEdit] = useState(false);
  const [updateId, setUpdateId] = useState(null);
  const [filter, setFilter] = useState("all");

  const dispatch = useDispatch();
  const user = useSelector((store) => store.todos.currentUser);
  const todos = useSelector((store) => store.todos.list);

  useEffect(() => {
    if (user?.id) dispatch(fetchTodo(user.id));
  }, [user]);

  useEffect(() => {
    if (updateId) {
      const getTodo = async () => {
        const todo = await getDoc(doc(db, `${user.id}`, updateId));
        setInput(todo.data());
        setIsEdit(true);
      };
      getTodo();
    }
  }, [updateId]);

  const handleChange = (e) => {
    setInput({ ...input, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.task.trim() === "" || input.priority.trim() === "") {
      toast.error("Enter all fields correctly!");
      return;
    }
    try {
      if (!isEdit) {
        dispatch(addTodo({ uid: user.id, data: input }));
        toast.success("Task added successfully!");
      } else {
        dispatch(updateTodo({ uid: user.id, updateId, data: input }));
        toast.success("Task updated successfully!");
        setIsEdit(false);
        setUpdateId(null);
      }
      dispatch(fetchTodo(user.id));
      setInput({ task: "", priority: "" });
    } catch (error) {
      toast.error("Something went wrong!");
      console.error(error);
    }
  };

  const handleStatusChange = (task) => {
    if (task.status === "completed") return;
    dispatch(updateTodo({
      uid: user.id,
      updateId: task.id,
      data: { ...task, status: "completed" }
    }));
    dispatch(fetchTodo(user.id));
  };

  const filteredTodos = todos.filter(todo =>
    filter === "all" ? true : filter === "active" ? todo.status !== "completed" : todo.status === "completed"
  );

  return (
    <div className="min-h-screen bg-black text-white flex justify-center items-center px-4 py-10 font-[Poppins]">
      <div className="w-full max-w-4xl bg-[#111111] border border-gray-700 rounded-3xl shadow-2xl p-8">
        <h2 className="text-center text-3xl font-semibold mb-8 tracking-wide">TaskBoard</h2>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-5 mb-10">
          <input
            type="text"
            id="task"
            value={input.task}
            onChange={handleChange}
            placeholder="Enter your task..."
            className="flex-1 bg-transparent border border-gray-600 rounded-xl p-3 text-white placeholder-gray-400 focus:border-white outline-none"
          />
          <select
            id="priority"
            value={input.priority}
            onChange={handleChange}
            className="w-full sm:w-40 bg-transparent border border-gray-600 rounded-xl p-3 text-white focus:border-white outline-none"
          >
            <option value="">Priority</option>
            <option value="low" className="text-black">Low</option>
            <option value="medium" className="text-black">Medium</option>
            <option value="high" className="text-black">High</option>
          </select>
          <button
            type="submit"
            className="bg-white text-black rounded-xl px-6 py-2 font-semibold hover:bg-gray-200 transition-all"
          >
            {isEdit ? "Update Task" : "Add Task"}
          </button>
        </form>

     
        <div className="flex justify-center sm:justify-end gap-5 mb-5">
          {["all", "active", "completed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-sm font-semibold capitalize ${
                filter === f ? "text-white underline" : "text-gray-400 hover:text-white"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

      
<div className="overflow-x-auto">
  <table className="w-full border border-gray-700 rounded-2xl overflow-hidden shadow-lg">
    <thead className="bg-gradient-to-r from-gray-800 to-gray-900 border-b border-gray-700 text-gray-300 uppercase text-sm tracking-wide">
      <tr>
        <th className="py-4 px-5 text-left">Task</th>
        <th className="py-4 px-5 text-left">Priority</th>
        <th className="py-4 px-5 text-left">Status</th>
        <th className="py-4 px-5 text-center">Actions</th>
      </tr>
    </thead>
    <tbody>
      {filteredTodos.length === 0 ? (
        <tr>
          <td colSpan="4" className="text-center py-8 text-gray-500 italic">
            No tasks found
          </td>
        </tr>
      ) : (
        filteredTodos.map((todo) => (
          <tr
            key={todo.id}
            className="border-b border-gray-800 hover:bg-gradient-to-r hover:from-gray-800 hover:to-gray-700 transition-all duration-200"
          >
    
            <td className="py-4 px-5 font-medium text-gray-200">
              {todo.task}
            </td>

        
            <td className="py-4 px-5">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  todo.priority === "high"
                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                    : todo.priority === "medium"
                    ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                    : "bg-green-500/20 text-green-400 border border-green-500/30"
                }`}
              >
                {todo.priority}
              </span>
            </td>

            <td className="py-4 px-5">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  todo.status === "completed"
                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                    : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                }`}
              >
                {todo.status}
              </span>
            </td>
            <td className="py-4 px-5 text-center flex justify-center gap-5">
              {todo.status !== "completed" && (
                <button
                  onClick={() => handleStatusChange(todo)}
                  className="text-green-400 hover:text-green-200 transition"
                  title="Mark as complete"
                >
                  <Check size={18} />
                </button>
              )}
              {todo.status !== "completed" && (
                <button
                  onClick={() => setUpdateId(todo.id)}
                  className="text-yellow-400 hover:text-yellow-200 transition"
                  title="Edit"
                >
                  <i className="bi bi-pencil-square"></i>
                </button>
              )}
              <button
                onClick={() => {
                  dispatch(deleteTodo({ uid: user.id, deleteId: todo.id }));
                  toast.success("Task deleted successfully!");
                  dispatch(fetchTodo(user.id));
                }}
                className="text-red-400 hover:text-red-200 transition"
                title="Delete"
              >
                <i className="bi bi-trash3"></i>
              </button>
            </td>
          </tr>
        ))
      )}
    </tbody>
  </table>
</div>

      </div>
    </div>
  );
};

export default Todos;
