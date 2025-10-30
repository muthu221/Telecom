import './style/App.css'
import Admin from './component/Admin'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Login from './component/Login';
import Otp from './component/Otp';
import Home from './component/home';
import Adminjogin from './component/Adminlogin';
import EditPlan from './component/Editplan.jsx';
import Payment from './component/payment';
import LandingPage from './component/landingpage.jsx';
import Signup from './component/Signup.jsx';
function App() {
  return (
    <div className='app'>
      
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/admin/*" element={<Admin />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/otp" element={<Otp />} />
            <Route path='/home' element={<Home />} />
            <Route path='/adminlogin' element={<Adminjogin />} />
            <Route path="edit-plan" element={<EditPlan />} />
            <Route path="/payment" element={<Payment />} />

          </Routes>
        </Router>
          </div>
  );
}

export default App;
