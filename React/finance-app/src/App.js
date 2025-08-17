import React, { useState, useEffect } from 'react';
import api from './api';

const App = () => {
  const [transactions, setTransactions] = useState([]);
  const [showTransactions, setShowTransactions] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    description: '',
    is_income: false,
    date: ''
  });

  const fetchTransactions = async () => {
    const response = await api.get('/transactions/');
    setTransactions(response.data);
  };

  const handleShowTransactions = () => {
    if (!showTransactions) {
      fetchTransactions();
    }
    setShowTransactions(!showTransactions);
  };

  useEffect(() => {
    // Remove automatic fetching on component mount
  }, []);

  const handleInputChange = (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData({
      ...formData,
      [event.target.name]: value,
    });
  }

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    // Prepare data with proper types
    const transactionData = {
      ...formData,
      amount: parseFloat(formData.amount)
    };

    if (editingTransaction) {
      // Update existing transaction
      await api.put(`/transactions/${editingTransaction.id}`, transactionData);
      setEditingTransaction(null);
    } else {
      // Create new transaction
      await api.post('/transactions/', transactionData);
    }

    if (showTransactions) {
      fetchTransactions();
    }
    setFormData({
      amount: '',
      category: '',
      description: '',
      is_income: false,
      date: ''
    });
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    setFormData({
      amount: transaction.amount.toString(),
      category: transaction.category,
      description: transaction.description,
      is_income: transaction.is_income,
      date: transaction.date
    });
  };

  const handleDelete = async (transactionId) => {
    if (window.confirm('Are you sure you want to delete this transaction?')) {
      await api.delete(`/transactions/${transactionId}`);
      if (showTransactions) {
        fetchTransactions();
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingTransaction(null);
    setFormData({
      amount: '',
      category: '',
      description: '',
      is_income: false,
      date: ''
    });
  };

  return (
    <div>
      <nav className='navbar navbar-dark bg-primary'>
        <div className='container-fluid'>
          <a className='navbar-brand' href='/'>
            Finance App
          </a>
        </div>
      </nav>

      <div className='container'>
        <h2>{editingTransaction ? 'Edit Transaction' : 'Add New Transaction'}</h2>
        <form onSubmit={handleFormSubmit}>
          <div className='mb-3 mt-3'>
            <label htmlFor='amount' className='form-label'>
              Amount
            </label>
            <input type='text' className='form-control' id='amount' name='amount' onChange={handleInputChange} value={formData.amount} />
          </div>

          <div className='mb-3 mt-3'>
            <label htmlFor='category' className='form-label'>
              Category
            </label>
            <input type='text' className='form-control' id='category' name='category' onChange={handleInputChange} value={formData.category} />
          </div>

          <div className='mb-3 mt-3'>
            <label htmlFor='description' className='form-label'>
              Description
            </label>
            <input type='text' className='form-control' id='description' name='description' onChange={handleInputChange} value={formData.description} />
          </div>

          <div className='mb-3 mt-3'>
            <label htmlFor='is_income' className='form-label'>
              Income
            </label>
            <input type='checkbox' id='is_income' name='is_income' onChange={handleInputChange} checked={formData.is_income} className='ms-3' />
          </div>

          <div className='mb-3 mt-3'>
            <label htmlFor='date' className='form-label'>
              Date
            </label>
            <input type='text' className='form-control' id='date' name='date' onChange={handleInputChange} value={formData.date} />
          </div>

          <button type='submit' className='btn btn-primary'>
            {editingTransaction ? 'Update' : 'Submit'}
          </button>
          {editingTransaction && (
            <button type='button' className='btn btn-secondary ms-2' onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </form>

        <div className='mt-3'>
          <button
            onClick={handleShowTransactions}
            className='btn btn-success'
          >
            {showTransactions ? 'Hide Transactions' : 'Show Transactions'}
          </button>
        </div>

        {showTransactions && (
          <table className='table table-striped table-bordered table-hover mt-3'>
            <thead>
              <tr>
                <th>Amount</th>
                <th>Category</th>
                <th>Description</th>
                <th>Income</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>{transaction.amount}</td>
                  <td>{transaction.category}</td>
                  <td>{transaction.description}</td>
                  <td>{transaction.is_income ? 'Yes' : 'No'}</td>
                  <td>{transaction.date}</td>
                  <td>
                    <button
                      className='btn btn-sm btn-outline-primary me-2'
                      onClick={() => handleEdit(transaction)}
                      title="Edit"
                    >
                      <span className="material-icons">edit</span>
                    </button>
                    <button
                      className='btn btn-sm btn-outline-danger'
                      onClick={() => handleDelete(transaction.id)}
                      title="Delete"
                    >
                      <span className="material-icons">delete</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        )}



      </div>


    </div>
  )

}



export default App;
