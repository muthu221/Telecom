import React, { useEffect, useState } from 'react';
import '../style/Maincontent.css';
import logo from "../assets/logo.png";
import name from "../assets/name.png";
import axios from 'axios';

function Maincontent() {
  const [invoices, setInvoices] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalOutstanding, setTotalOutstanding] = useState(0);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/recent-invoices");
        if (res.data.success) {
          setInvoices(res.data.invoices);
          setTotalRevenue(res.data.totalRevenue);
          setTotalOutstanding(res.data.totalOutstanding);
        }
      } catch (error) {
        console.error("Error fetching invoices:", error);
      }
    };

    fetchInvoices();
  }, []);

  return (
    <div className='main-content'>
      <div className='header'>
        <div>
          <img id='logo' src={logo} alt="Logo" />
          <img id='name1' src={name} alt="Name" />
        </div>
      </div>

      <div className='cards'>
        <div className='card'>
          <h3>Total Revenue (This Month)</h3>
          <p>₹{totalRevenue}</p>
        </div>
        <div className='card'>
          <h3>Outstanding Invoices</h3>
          <p>₹{totalOutstanding}</p>
        </div>
      </div>

      <h2 style={{ marginTop: 40 }}>Recent Invoices</h2>
      <table>
        <thead>
          <tr>
            <th>Phone No</th>
            <th>Customer</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((item, index) => (
            <tr key={index}>
              <td>{item.invoiceId}</td>
              <td>{item.customer}</td>
              <td>{item.date}</td>
              <td>₹{item.amount}</td>
              <td>{item.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Maincontent;
