import Web3 from "web3";
import SupplyChainContract from "./contracts/SupplyChain.json";

class Web3Service {
  constructor() {
    this.web3 = null;
    this.account = null;
    this.supplyChainContract = null;
    this.networkId = null;
  }

  async initWeb3() {
    if (window.ethereum) {
      this.web3 = new Web3(window.ethereum);
      try {
        await window.ethereum.request({ method: 'eth_requestAccounts' });
      } catch (error) {
        console.error("User denied account access");
        throw new Error("User denied account access");
      }
    } else if (window.web3) {
      this.web3 = new Web3(window.web3.currentProvider);
    } else {
      // Fallback to Ganache for development
      this.web3 = new Web3(new Web3.providers.HttpProvider("http://127.0.0.1:7545"));
    }

    const accounts = await this.web3.eth.getAccounts();
    this.account = accounts[0];

    if (!this.account) {
      throw new Error("No accounts found. Please connect your wallet.");
    }

    this.networkId = await this.web3.eth.net.getId();

    const deployedNetwork = SupplyChainContract.networks[this.networkId];

    if (!deployedNetwork) {
      throw new Error("Smart contract not deployed on current network");
    }

    this.supplyChainContract = new this.web3.eth.Contract(SupplyChainContract.abi, deployedNetwork.address);

    return {
      web3: this.web3,
      account: this.account,
      contract: this.supplyChainContract,
    };
  }

  async connectWallet() {
    if (!window.ethereum) {
      throw new Error("No wallet found. Please install MetaMask or use a Web3 browser.");
    }

    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      return await this.initWeb3();
    } catch (error) {
      console.error("Failed to connect wallet:", error);
      throw error;
    }
  }

  async switchAccount() {
    if (!window.ethereum) {
      throw new Error("No wallet found");
    }

    try {
      const accounts = await this.web3.eth.getAccounts();
      if (accounts.length > 0) {
        this.account = accounts[0];
        return this.account;
      }
      throw new Error("No accounts available");
    } catch (error) {
      console.error("Failed to switch account:", error);
      throw error;
    }
  }

  isWalletConnected() {
    return !!(this.web3 && this.account);
  }

  disconnect() {
    this.web3 = null;
    this.account = null;
    this.supplyChainContract = null;
    this.networkId = null;
  }

  formatAddress(address) {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  async registerStakeholder(address, role, name) {
    try {
      return await this.supplyChainContract.methods
        .registerStakeholder(address, role, name)
        .send({ from: this.account });
    } catch (error) {
      console.error("Error registering stakeholder:", error);
      throw error;
    }
  }

  async createProduct(name, description, batchNumber) {
    try {
      return await this.supplyChainContract.methods
        .createProduct(name, description, batchNumber)
        .send({ from: this.account });
    } catch (error) {
      console.error("Error creating product:", error);
      throw error;
    }
  }

  async transferProduct(productId, to, notes) {
    try {
      return await this.supplyChainContract.methods.transferProduct(productId, to, notes).send({ from: this.account });
    } catch (error) {
      console.error("Error transferring product:", error);
      throw error;
    }
  }

  async addCheckpoint(productId, location, qualityNotes, passed) {
    try {
      return await this.supplyChainContract.methods
        .addCheckpoint(productId, location, qualityNotes, passed)
        .send({ from: this.account });
    } catch (error) {
      console.error("Error adding checkpoint:", error);
      throw error;
    }
  }

  async getProduct(productId) {
    try {
      return await this.supplyChainContract.methods.getProduct(productId).call();
    } catch (error) {
      console.error("Error getting product:", error);
      throw error;
    }
  }

  async getProductHistory(productId) {
    try {
      return await this.supplyChainContract.methods.getProductHistory(productId).call();
    } catch (error) {
      console.error("Error getting product history:", error);
      throw error;
    }
  }

  async verifyAuthenticity(productId) {
    try {
      return await this.supplyChainContract.methods.verifyAuthenticity(productId).call();
    } catch (error) {
      console.error("Error verifying authenticity:", error);
      throw error;
    }
  }

  async getAllProducts() {
    try {
      return await this.supplyChainContract.methods.getAllProducts().call();
    } catch (error) {
      console.error("Error getting all products:", error);
      throw error;
    }
  }

  async getStakeholder(address) {
    try {
      return await this.supplyChainContract.methods.getStakeholder(address).call();
    } catch (error) {
      console.error("Error getting stakeholder:", error);
      throw error;
    }
  }

  getRoleString(roleNumber) {
    const roles = ["MANUFACTURER", "DISTRIBUTOR", "RETAILER", "CONSUMER"];
    return roles[roleNumber] || "UNKNOWN";
  }

  getStateString(stateNumber) {
    const states = ["MANUFACTURED", "DISTRIBUTED", "RETAILED", "SOLD"];
    return states[stateNumber] || "UNKNOWN";
  }

  formatTimestamp(timestamp) {
    return new Date(Number(timestamp) * 1000).toLocaleString();
  }
}

export default new Web3Service();
