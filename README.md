# Supply Chain DApp

A decentralized application (DApp) for supply chain tracking and management built with Truffle, Solidity, and React. This project demonstrates advanced blockchain features including multi-party supply chain management, role-based access control, product authenticity verification, and comprehensive audit trails.

## 🚀 Features

### Smart Contract Features

- **Multi-Role Access Control**: Manufacturer, Distributor, Retailer, Consumer roles
- **Product Lifecycle Management**: Complete tracking from manufacturing to consumer
- **Quality Assurance System**: Checkpoint-based quality control with pass/fail tracking
- **Authenticity Verification**: Blockchain-based product authenticity verification
- **Audit Trail**: Complete history of all product transfers and quality checks
- **Event Logging**: Comprehensive event system for transparency

### Frontend Features

- **Modern React Interface**: Clean, responsive UI with role-based functionality
- **Wallet Integration**: MetaMask and Web3 wallet support with connect/disconnect
- **Real-time Updates**: Live blockchain data integration
- **Product Tracking**: Visual timeline of product journey
- **Quality Management**: Interactive quality checkpoint system
- **Responsive Design**: Mobile-friendly interface

## 🛠 Technology Stack

- **Smart Contracts**: Solidity ^0.8.19
- **Development Framework**: Truffle Suite
- **Frontend**: React 18
- **Blockchain Integration**: Web3.js
- **Styling**: CSS3 with modern design system
- **Testing**: Truffle Test Suite with Mocha
- **Local Blockchain**: Ganache CLI

## 📋 Prerequisites

Before running this project, make sure you have:

- **Node.js** (v16.0.0 or higher)
- **npm** (v8.0.0 or higher)
- **Truffle Suite** (`npm install -g truffle`)
- **Ganache CLI** (`npm install -g ganache-cli`)
- **MetaMask** browser extension (optional, for wallet testing)

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Clone the repository
git clone https://github.com/amirmfallah/supply-chain-dapp.git
cd supply-chain-dapp

# Install all dependencies (root + client)
npm run setup
```

### 2. Start Development Environment

```bash
# Start Ganache and React app simultaneously
npm run dev
```

This will:

- Start Ganache on `http://127.0.0.1:7545`
- Start React dev server on `http://localhost:3000`

### 3. Access the DApp

Open your browser and navigate to `http://localhost:3000`

## 📝 Available Scripts

### Development

- `npm run setup` - Install all dependencies and deploy contracts
- `npm run dev` - Start Ganache and React app simultaneously
- `npm start` - Start React development server only
- `npm run ganache` - Start Ganache blockchain

### Smart Contracts

- `npm run compile` - Compile smart contracts
- `npm run migrate` - Deploy contracts to local network
- `npm run deploy` - Compile and migrate contracts
- `npm test` - Run all Truffle tests
- `npm run test:simple` - Run simplified test suite

### Security

- `npm run security:test` - Run Snyk vulnerability testing
- `npm run security:monitor` - Monitor for new vulnerabilities
- `npm run security:fix` - Automatically fix vulnerabilities
- `npm run audit` - Run comprehensive security audit

### Build & Deploy

- `npm run build` - Build React app for production
- `npm run clean` - Clean build artifacts

## 🏗 Project Structure

```
supply-chain-dapp/
├── contracts/                 # Smart contracts
│   ├── AccessControl.sol     # Role-based access control
│   ├── SupplyChain.sol       # Main supply chain logic
│   └── Migrations.sol        # Truffle migrations
├── migrations/               # Deployment scripts
│   ├── 1_initial_migration.js
│   └── 2_deploy_contracts.js
├── test/                     # Smart contract tests
│   ├── SupplyChain.test.js   # Comprehensive tests
│   └── SupplyChainSimple.test.js # Basic functionality tests
├── client/                   # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── services/         # Web3 integration
│   │   ├── App.js           # Main app component
│   │   ├── App.css          # Styling
│   │   └── index.js         # Entry point
│   └── package.json
├── build/                    # Compiled contracts (generated)
├── truffle-config.js        # Truffle configuration
├── package.json             # Project dependencies and scripts
└── README.md               # This file
```

## 🔧 Manual Setup (Alternative)

If you prefer manual setup:

### 1. Install Dependencies

```bash
# Root dependencies
npm install

# Client dependencies
cd client && npm install && cd ..
```

### 2. Start Ganache

```bash
ganache-cli --host 127.0.0.1 --port 7545 --deterministic
```

### 3. Deploy Contracts

```bash
truffle migrate --reset
```

### 4. Start Frontend

```bash
cd client && npm start
```

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Run Specific Tests

```bash
npm run test:simple
```

### Test Coverage

The test suite covers:

- Stakeholder registration and management
- Product creation and lifecycle
- Supply chain transfers
- Quality checkpoint system
- Access control and permissions
- Product authenticity verification
- Complete audit trail functionality

## 🎯 Usage Guide

### 1. Initial Setup

1. Start the application with `npm run dev`
2. Connect your MetaMask wallet (or use Ganache accounts)
3. Access the Admin panel to register stakeholders

### 2. Register Stakeholders

- Go to **Admin** tab
- Register different stakeholders with roles:
  - Manufacturer: Can create products
  - Distributor: Can receive and distribute products
  - Retailer: Can sell to consumers
  - Consumer: Can track product authenticity

### 3. Product Lifecycle

1. **Manufacturer**: Create products with details
2. **Transfer**: Move products through supply chain
3. **Quality Checks**: Add checkpoints at each stage
4. **Track**: View complete product history

### 4. Key Features

- **Dashboard**: Overview of all products
- **Track Product**: Search and view product journey
- **My Actions**: Role-specific functionality
- **Admin Panel**: Stakeholder management

## 🔐 Smart Contract Architecture

### AccessControl.sol

- Role-based permission system
- Stakeholder registration and management
- Owner-only administrative functions

### SupplyChain.sol

- Inherits from AccessControl
- Product lifecycle management
- Transfer and checkpoint functionality
- Authenticity verification
- Complete audit trail

## 🚨 Security Features

- **Role-Based Access Control**: Strict permission system
- **Owner Authorization**: Critical functions restricted to contract owner
- **Input Validation**: Comprehensive parameter validation
- **Event Logging**: Complete transparency through events
- **State Management**: Proper state transitions and validations
- **Vulnerability Scanning**: Integrated Snyk security monitoring
- **Dependency Auditing**: Automated NPM security audits
- **Comprehensive Testing**: 34 test cases covering security scenarios

### Security Documentation

See [SECURITY.md](./SECURITY.md) for detailed security analysis, vulnerability reports, and mitigation strategies.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🏆 Academic Context

This project was developed for SIT728 - Blockchain Technologies and Real-World Applications, demonstrating:

- **Advanced Smart Contract Development** with inheritance and modularity
- **DApp Architecture** with modern web technologies
- **Supply Chain Use Case** implementation
- **Comprehensive Testing** and documentation
- **Professional Development Practices**

## 🔗 Links

- [Truffle Documentation](https://trufflesuite.com/docs/)
- [React Documentation](https://reactjs.org/docs/)
- [Web3.js Documentation](https://web3js.readthedocs.io/)
- [Solidity Documentation](https://docs.soliditylang.org/)

## ⚡ Troubleshooting

### Common Issues

1. **MetaMask Connection Issues**

   - Ensure MetaMask is connected to localhost:7545
   - Import Ganache accounts using private keys

2. **Contract Not Found**

   - Run `npm run migrate` to redeploy contracts
   - Check Ganache is running on correct port

3. **Frontend Build Issues**

   - Delete `client/node_modules` and run `npm run install:client`
   - Ensure all dependencies are installed

4. **Test Failures**
   - Ensure Ganache is running
   - Run `npm run migrate` before testing

For more issues, check the GitHub Issues page or create a new issue.
