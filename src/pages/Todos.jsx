import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addTodo, deleteTodo, fetchTodo, updateTodo } from "../features/todos/todoSlice";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import { toast } from "react-toastify";
import { Check, Pencil, Trash2 } from "lucide-react";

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
    dispatch(
      updateTodo({
        uid: user.id,
        updateId: task.id,
        data: { ...task, status: "completed" },
      })
    );
    dispatch(fetchTodo(user.id));
  };

  const filteredTodos = todos.filter((todo) =>
    filter === "all"
      ? true
      : filter === "active"
      ? todo.status !== "completed"
      : todo.status === "completed"
  );

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center py-16 px-4 text-white font-[Inter]">
      <div className="w-full max-w-5xl">
        <h1 className="text-5xl font-bold text-center mb-10 bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          TaskFlow
        </h1>

       
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-4 mb-8 bg-white/10 border border-white/20 rounded-2xl p-5 backdrop-blur-md shadow-xl"
        >
          <input
            id="task"
            value={input.task}
            onChange={handleChange}
            placeholder="Add your task..."
            className="flex-1 p-3 rounded-xl bg-transparent border border-white/20 focus:border-cyan-400 outline-none placeholder-gray-400"
          />
          <select
            id="priority"
            value={input.priority}
            onChange={handleChange}
            className="bg-transparent border border-white/20 p-3 rounded-xl text-white focus:border-cyan-400 outline-none"
          >
            <option value="">Priority</option>
            <option value="low" className="text-black">Low</option>
            <option value="medium" className="text-black">Medium</option>
            <option value="high" className="text-black">High</option>
          </select>
          <button
            type="submit"
            className="bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-semibold rounded-xl px-6 py-2 hover:scale-[1.03] transition-transform"
          >
            {isEdit ? "Update" : "Add"}
          </button>
        </form>

      
        <div className="flex justify-center gap-4 mb-10">
          {["all", "active", "completed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`capitalize px-4 py-2 rounded-full text-sm font-semibold transition ${
                filter === f
                  ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-black"
                  : "text-gray-400 hover:text-white hover:bg-white/10"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTodos.length === 0 ? (
            <p className="text-center text-gray-500 col-span-full italic">
              No tasks found
            </p>
          ) : (
            filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className="bg-white/10 border border-white/20 rounded-2xl p-5 shadow-lg backdrop-blur-md hover:bg-white/20 transition"
              >
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-semibold mb-2">{todo.task}</h3>
                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      todo.priority === "high"
                        ? "bg-red-500/20 text-red-400 border border-red-400/30"
                        : todo.priority === "medium"
                        ? "bg-yellow-500/20 text-yellow-400 border border-yellow-400/30"
                        : "bg-green-500/20 text-green-400 border border-green-400/30"
                    }`}
                  >
                    {todo.priority}
                  </span>
                </div>

                <p
                  className={`text-sm mt-2 ${
                    todo.status === "completed"
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}
                >
                  {todo.status}
                </p>

                <div className="flex justify-end mt-4 gap-4">
                  {todo.status !== "completed" && (
                    <button
                      onClick={() => handleStatusChange(todo)}
                      title="Mark as complete"
                      className="text-green-400 hover:text-green-200 transition"
                    >
                      <Check size={18} />
                    </button>
                  )}
                  {todo.status !== "completed" && (
                    <button
                      onClick={() => setUpdateId(todo.id)}
                      title="Edit task"
                      className="text-yellow-400 hover:text-yellow-200 transition"
                    >
                      <Pencil size={18} />
                    </button>
                  )}
                  <button
                    onClick={() => {
                      dispatch(deleteTodo({ uid: user.id, deleteId: todo.id }));
                      toast.success("Task deleted successfully!");
                      dispatch(fetchTodo(user.id));
                    }}
                    title="Delete task"
                    className="text-red-400 hover:text-red-200 transition"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Todos;
