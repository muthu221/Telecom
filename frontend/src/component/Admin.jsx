import React from "react";
import '../style/Admin.css'
import Sidebar from './sidebar.jsx'
import Maincontent from './Maincontent.jsx'
import Plan from './Plan.jsx'
import EditPlan from './Editplan.jsx'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import AddPlan from "./addplan.jsx";
function Admin() {
    return(
         <>
        <div className="admin-container">
        <Sidebar/>
        <Routes>
          <Route path="dashboard" element={<Maincontent/>} />
          <Route path="plan" element={<Plan/>} />
          <Route path="editplan" element={<EditPlan/>} />
          <Route path="addplan" element={<AddPlan/>} />
        </Routes>
        </div>

         </>
    );
}
export default Admin