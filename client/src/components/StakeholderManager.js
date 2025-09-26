import React, { useState, useEffect } from 'react';
import Web3Service from '../services/Web3Service';

const StakeholderManager = ({ onStakeholderUpdate }) => {
  const [stakeholders, setStakeholders] = useState([]);
  const [newStakeholder, setNewStakeholder] = useState({
    address: '',
    role: '0',
    name: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const roles = [
    { value: '0', label: 'Manufacturer' },
    { value: '1', label: 'Distributor' },
    { value: '2', label: 'Retailer' },
    { value: '3', label: 'Consumer' }
  ];

  useEffect(() => {
    loadStakeholders();
  }, []);

  const loadStakeholders = async () => {
    try {
      const stakeholderList = [];
      for (let roleIndex = 0; roleIndex < 4; roleIndex++) {
        const roleMembers = await Web3Service.supplyChainContract.methods
          .getRoleMembers(roleIndex)
          .call();

        for (const address of roleMembers) {
          const stakeholder = await Web3Service.getStakeholder(address);
          if (stakeholder.isActive) {
            stakeholderList.push({
              ...stakeholder,
              address
            });
          }
        }
      }
      setStakeholders(stakeholderList);
    } catch (error) {
      console.error('Error loading stakeholders:', error);
    }
  };

  const handleRegisterStakeholder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await Web3Service.registerStakeholder(
        newStakeholder.address,
        parseInt(newStakeholder.role),
        newStakeholder.name
      );

      setMessage('Stakeholder registered successfully!');
      setNewStakeholder({ address: '', role: '0', name: '' });
      loadStakeholders();
      if (onStakeholderUpdate) onStakeholderUpdate();
    } catch (error) {
      setMessage('Error registering stakeholder: ' + error.message);
    }

    setLoading(false);
  };

  const handleInputChange = (e) => {
    setNewStakeholder({
      ...newStakeholder,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="stakeholder-manager">
      <div className="register-form">
        <h3>Register New Stakeholder</h3>
        <form onSubmit={handleRegisterStakeholder}>
          <div className="form-group">
            <label>Wallet Address:</label>
            <input
              type="text"
              name="address"
              value={newStakeholder.address}
              onChange={handleInputChange}
              placeholder="0x..."
              required
            />
          </div>

          <div className="form-group">
            <label>Role:</label>
            <select
              name="role"
              value={newStakeholder.role}
              onChange={handleInputChange}
              required
            >
              {roles.map(role => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Name:</label>
            <input
              type="text"
              name="name"
              value={newStakeholder.name}
              onChange={handleInputChange}
              placeholder="Organization name"
              required
            />
          </div>

          <div className="form-buttons">
            <button type="submit" disabled={loading}>
              {loading ? 'Registering...' : 'Register Stakeholder'}
            </button>
          </div>
        </form>

        {message && (
          <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}
      </div>

      <div className="stakeholder-list">
        <h3>Registered Stakeholders</h3>
        {stakeholders.length === 0 ? (
          <p>No stakeholders registered yet.</p>
        ) : (
          <div className="stakeholder-grid">
            {stakeholders.map((stakeholder, index) => (
              <div key={index} className="stakeholder-card">
                <h4>{stakeholder.name}</h4>
                <p><strong>Role:</strong> {Web3Service.getRoleString(stakeholder.role)}</p>
                <p><strong>Address:</strong> {stakeholder.address}</p>
                <p><strong>Registered:</strong> {Web3Service.formatTimestamp(stakeholder.registeredAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StakeholderManager;