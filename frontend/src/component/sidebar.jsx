import { Link } from 'react-router-dom';
import '../style/Sidebar.css';

function Sidebar() {
    return (
        <div className="sidebar">
            <h2>Admin</h2>
            <ul>
                <li><Link to='/admin/dashboard'>Dashboard</Link></li>
                <li><Link to='/admin/plan'>Plan</Link></li>     
                <li><Link to='/'>Logout</Link></li>
            </ul>
           
        </div>
    );
}

export default Sidebar;
