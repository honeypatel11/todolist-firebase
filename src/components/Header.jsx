import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../config/firebase";
import { logout } from "../features/todos/todoSlice";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      dispatch(logout());
      navigate("/sign-in");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <header className="bg-black border-b border-gray-800 px-4 lg:px-6 py-4 shadow-md sticky top-0 z-50">
      <div className="container mx-auto">
        <nav className="font-[Poppins]">
          <div className="flex justify-between items-center">
        
            <Link
              to="/"
              className="text-white text-2xl font-semibold tracking-wide hover:text-gray-300 transition-all"
            >
              TaskBoard
            </Link>

   
            <ul className="flex items-center space-x-6">
              <li>
                <button
                  onClick={handleLogout}
                  className="border border-white text-white px-6 py-2 rounded-lg hover:bg-white hover:text-black transition-all duration-200 font-medium"
                >
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
