import { Link } from 'react-router-dom'
import { EmptyState } from '../components/States'
export default function NotFound() {
  return <div className="container-x pt-32"><EmptyState title="Page not found" text="That page doesn’t exist or has moved." action={<Link to="/" className="btn-primary">Back to home</Link>} /></div>
}
