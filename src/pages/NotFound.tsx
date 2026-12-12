import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="p-8 text-center">
      <h1 className="text-xl font-semibold mb-2">Page not found</h1>
      <Link to="/" className="text-indigo-600 underline">Go to dashboard</Link>
    </div>
  );
}
