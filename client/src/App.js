import React, { useState, useEffect } from "react";
import "./App.css";
import Web3Service from "./services/Web3Service";
import StakeholderManager from "./components/StakeholderManager";
import ProductManager from "./components/ProductManager";
import ProductTracker from "./components/ProductTracker";

function App() {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentStakeholder, setCurrentStakeholder] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    initWeb3();
  }, []);

  const initWeb3 = async () => {
    try {
      const { web3, account, contract } = await Web3Service.initWeb3();
      setWeb3(web3);
      setAccount(account);
      setContract(contract);
      setIsConnected(true);

      const stakeholder = await Web3Service.getStakeholder(account);
      if (stakeholder.isActive) {
        setCurrentStakeholder(stakeholder);
      }

      setLoading(false);
    } catch (error) {
      setError("Failed to initialize Web3: " + error.message);
      setIsConnected(false);
      setLoading(false);
    }
  };

  const connectWallet = async () => {
    try {
      setLoading(true);
      setError("");
      const { web3, account, contract } = await Web3Service.connectWallet();
      setWeb3(web3);
      setAccount(account);
      setContract(contract);
      setIsConnected(true);

      const stakeholder = await Web3Service.getStakeholder(account);
      if (stakeholder.isActive) {
        setCurrentStakeholder(stakeholder);
      }

      setLoading(false);
    } catch (error) {
      setError("Failed to connect wallet: " + error.message);
      setLoading(false);
    }
  };

  const disconnectWallet = () => {
    Web3Service.disconnect();
    setWeb3(null);
    setAccount("");
    setContract(null);
    setCurrentStakeholder(null);
    setIsConnected(false);
    setError("");
  };

  const refreshStakeholder = async () => {
    try {
      const stakeholder = await Web3Service.getStakeholder(account);
      setCurrentStakeholder(stakeholder.isActive ? stakeholder : null);
    } catch (error) {
      console.error("Failed to refresh stakeholder:", error);
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">
          <h2>Loading Supply Chain DApp...</h2>
          <p>Connecting to blockchain...</p>
        </div>
      </div>
    );
  }

  if (error && !isConnected) {
    return (
      <div className="app-container">
        <div className="error">
          <h2>Connection Error</h2>
          <p>{error}</p>
          <div className="error-actions">
            <button onClick={connectWallet}>Connect Wallet</button>
            <button onClick={initWeb3} className="btn-secondary">Retry</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Supply Chain Tracker</h1>
            <div className="account-info">
              {isConnected ? (
                <>
                  <p>Account: {Web3Service.formatAddress(account)}</p>
                  {currentStakeholder && (
                    <p>
                      Role: {Web3Service.getRoleString(currentStakeholder.role)} - {currentStakeholder.name}
                    </p>
                  )}
                </>
              ) : (
                <p>Wallet not connected</p>
              )}
            </div>
          </div>
          <div className="header-right">
            {isConnected ? (
              <div className="wallet-controls">
                <div className="connection-status">
                  <span className="status-dot connected"></span>
                  <span>Connected</span>
                </div>
                <button onClick={disconnectWallet} className="btn-secondary">
                  Disconnect
                </button>
              </div>
            ) : (
              <button onClick={connectWallet} className="btn-primary">
                🔗 Connect Wallet
              </button>
            )}
          </div>
        </div>
      </header>

      <nav className="tab-navigation">
        <button className={activeTab === "dashboard" ? "active" : ""} onClick={() => setActiveTab("dashboard")}>
          📊 Dashboard
        </button>
        <button className={activeTab === "track" ? "active" : ""} onClick={() => setActiveTab("track")}>
          🔍 Track Product
        </button>
        {currentStakeholder && (
          <button className={activeTab === "manage" ? "active" : ""} onClick={() => setActiveTab("manage")}>
            ⚙️ My Actions
          </button>
        )}
        <button className={activeTab === "admin" ? "active" : ""} onClick={() => setActiveTab("admin")}>
          👥 Admin
        </button>
      </nav>

      <main className="main-content">
        {activeTab === "dashboard" && (
          <div className="tab-content">
            <h2>Supply Chain Overview</h2>
            <ProductManager showCreateForm={true} currentStakeholder={currentStakeholder} />
          </div>
        )}

        {activeTab === "track" && (
          <div className="tab-content">
            <h2>Track Product Journey</h2>
            <ProductTracker />
          </div>
        )}

        {activeTab === "manage" && (
          <div className="tab-content">
            <h2>My Actions</h2>
            {!currentStakeholder ? (
              <div className="info-box">
                <h3>🚫 Access Restricted</h3>
                <p>
                  You need to be a registered stakeholder to perform actions. Please contact an admin to register your
                  account.
                </p>
              </div>
            ) : (
              <div className="role-actions">
                <div className="role-header">
                  <h3>Available Actions for {Web3Service.getRoleString(currentStakeholder.role)}</h3>
                  <span className={`role-badge ${Web3Service.getRoleString(currentStakeholder.role).toLowerCase()}`}>
                    {Web3Service.getRoleString(currentStakeholder.role)}
                  </span>
                </div>
                <ProductManager showCreateForm={true} currentStakeholder={currentStakeholder} />
              </div>
            )}
          </div>
        )}

        {activeTab === "admin" && (
          <div className="tab-content">
            <h2>Admin Panel</h2>
            <div className="admin-warning">
              <h3>⚠️ Administrator Functions</h3>
              <p>Only contract owners can register new stakeholders in the supply chain.</p>
            </div>
            <StakeholderManager onStakeholderUpdate={refreshStakeholder} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
