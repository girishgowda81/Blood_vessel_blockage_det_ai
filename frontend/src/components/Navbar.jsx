import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="bg-white shadow">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <Activity className="h-8 w-8 text-blue-600" />
            <span className="font-bold text-xl text-slate-800">VascuScan AI+</span>
          </Link>
          <div className="flex space-x-4">
            <Link to="/" className="text-slate-600 hover:text-blue-600 px-3 py-2 rounded-md font-medium">Home</Link>
            <Link to="/scan" className="text-slate-600 hover:text-blue-600 px-3 py-2 rounded-md font-medium">New Scan</Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
