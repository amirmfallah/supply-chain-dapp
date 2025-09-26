// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./AccessControl.sol";

contract SupplyChain is AccessControl {
    enum ProductState { MANUFACTURED, DISTRIBUTED, RETAILED, SOLD }

    struct Product {
        uint256 id;
        string name;
        string description;
        string batchNumber;
        uint256 manufactureDate;
        address manufacturer;
        address currentOwner;
        ProductState state;
        bool exists;
    }

    struct Checkpoint {
        uint256 productId;
        address inspector;
        string location;
        string qualityNotes;
        uint256 timestamp;
        bool passed;
    }

    struct Transfer {
        uint256 productId;
        address from;
        address to;
        uint256 timestamp;
        string notes;
    }

    mapping(uint256 => Product) public products;
    mapping(uint256 => Checkpoint[]) public productCheckpoints;
    mapping(uint256 => Transfer[]) public productTransfers;

    uint256 public productCounter;

    event ProductCreated(uint256 indexed productId, string name, address indexed manufacturer);
    event ProductTransferred(uint256 indexed productId, address indexed from, address indexed to, ProductState newState);
    event CheckpointAdded(uint256 indexed productId, address indexed inspector, bool passed);
    event ProductStateChanged(uint256 indexed productId, ProductState newState);

    modifier productExists(uint256 _productId) {
        require(products[_productId].exists, "Product does not exist");
        _;
    }

    modifier onlyProductOwner(uint256 _productId) {
        require(products[_productId].currentOwner == msg.sender, "Only product owner can perform this action");
        _;
    }

    function createProduct(
        string memory _name,
        string memory _description,
        string memory _batchNumber
    ) external onlyRole(Role.MANUFACTURER) {
        require(bytes(_name).length > 0, "Product name cannot be empty");
        require(bytes(_batchNumber).length > 0, "Batch number cannot be empty");

        productCounter++;

        products[productCounter] = Product({
            id: productCounter,
            name: _name,
            description: _description,
            batchNumber: _batchNumber,
            manufactureDate: block.timestamp,
            manufacturer: msg.sender,
            currentOwner: msg.sender,
            state: ProductState.MANUFACTURED,
            exists: true
        });

        emit ProductCreated(productCounter, _name, msg.sender);
        emit ProductStateChanged(productCounter, ProductState.MANUFACTURED);
    }

    function transferProduct(
        uint256 _productId,
        address _to,
        string memory _notes
    ) external
        productExists(_productId)
        onlyProductOwner(_productId)
        onlyActiveStakeholder
    {
        require(_to != address(0), "Invalid recipient address");
        require(stakeholders[_to].isActive, "Recipient is not an active stakeholder");
        require(_to != msg.sender, "Cannot transfer to self");

        Product storage product = products[_productId];
        address previousOwner = product.currentOwner;
        product.currentOwner = _to;

        Role recipientRole = stakeholders[_to].role;

        if (recipientRole == Role.DISTRIBUTOR) {
            product.state = ProductState.DISTRIBUTED;
        } else if (recipientRole == Role.RETAILER) {
            product.state = ProductState.RETAILED;
        } else if (recipientRole == Role.CONSUMER) {
            product.state = ProductState.SOLD;
        }

        productTransfers[_productId].push(Transfer({
            productId: _productId,
            from: previousOwner,
            to: _to,
            timestamp: block.timestamp,
            notes: _notes
        }));

        emit ProductTransferred(_productId, previousOwner, _to, product.state);
        emit ProductStateChanged(_productId, product.state);
    }

    function addCheckpoint(
        uint256 _productId,
        string memory _location,
        string memory _qualityNotes,
        bool _passed
    ) external productExists(_productId) onlyActiveStakeholder {
        require(
            stakeholders[msg.sender].role == Role.MANUFACTURER ||
            stakeholders[msg.sender].role == Role.DISTRIBUTOR ||
            stakeholders[msg.sender].role == Role.RETAILER,
            "Only manufacturers, distributors, and retailers can add checkpoints"
        );

        productCheckpoints[_productId].push(Checkpoint({
            productId: _productId,
            inspector: msg.sender,
            location: _location,
            qualityNotes: _qualityNotes,
            timestamp: block.timestamp,
            passed: _passed
        }));

        emit CheckpointAdded(_productId, msg.sender, _passed);
    }

    function getProduct(uint256 _productId) external view productExists(_productId) returns (Product memory) {
        return products[_productId];
    }

    function getProductCheckpoints(uint256 _productId) external view productExists(_productId) returns (Checkpoint[] memory) {
        return productCheckpoints[_productId];
    }

    function getProductTransfers(uint256 _productId) external view productExists(_productId) returns (Transfer[] memory) {
        return productTransfers[_productId];
    }

    function verifyAuthenticity(uint256 _productId) external view productExists(_productId) returns (bool, string memory) {
        Product memory product = products[_productId];

        if (!stakeholders[product.manufacturer].isActive) {
            return (false, "Manufacturer is not verified");
        }

        Checkpoint[] memory checkpoints = productCheckpoints[_productId];
        for (uint i = 0; i < checkpoints.length; i++) {
            if (!checkpoints[i].passed) {
                return (false, "Product failed quality checkpoint");
            }
        }

        return (true, "Product is authentic and passed all checkpoints");
    }

    function getProductHistory(uint256 _productId) external view productExists(_productId) returns (
        Product memory product,
        Transfer[] memory transfers,
        Checkpoint[] memory checkpoints
    ) {
        return (
            products[_productId],
            productTransfers[_productId],
            productCheckpoints[_productId]
        );
    }

    function getAllProducts() external view returns (uint256[] memory) {
        uint256[] memory productIds = new uint256[](productCounter);
        for (uint256 i = 1; i <= productCounter; i++) {
            productIds[i - 1] = i;
        }
        return productIds;
    }
}