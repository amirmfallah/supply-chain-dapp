// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract AccessControl {
    enum Role { MANUFACTURER, DISTRIBUTOR, RETAILER, CONSUMER }

    struct Stakeholder {
        address walletAddress;
        Role role;
        string name;
        bool isActive;
        uint256 registeredAt;
    }

    mapping(address => Stakeholder) public stakeholders;
    mapping(Role => address[]) public roleMembers;

    address public owner;

    event StakeholderRegistered(address indexed stakeholder, Role role, string name);
    event StakeholderDeactivated(address indexed stakeholder);
    event RoleChanged(address indexed stakeholder, Role oldRole, Role newRole);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    modifier onlyActiveStakeholder() {
        require(stakeholders[msg.sender].isActive, "Only active stakeholders can perform this action");
        _;
    }

    modifier onlyRole(Role _role) {
        require(stakeholders[msg.sender].role == _role && stakeholders[msg.sender].isActive, "Insufficient permissions");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function registerStakeholder(
        address _stakeholder,
        Role _role,
        string memory _name
    ) external onlyOwner {
        require(_stakeholder != address(0), "Invalid address");
        require(!stakeholders[_stakeholder].isActive, "Stakeholder already registered");
        require(bytes(_name).length > 0, "Name cannot be empty");

        stakeholders[_stakeholder] = Stakeholder({
            walletAddress: _stakeholder,
            role: _role,
            name: _name,
            isActive: true,
            registeredAt: block.timestamp
        });

        roleMembers[_role].push(_stakeholder);

        emit StakeholderRegistered(_stakeholder, _role, _name);
    }

    function deactivateStakeholder(address _stakeholder) external onlyOwner {
        require(stakeholders[_stakeholder].isActive, "Stakeholder not active");
        stakeholders[_stakeholder].isActive = false;
        emit StakeholderDeactivated(_stakeholder);
    }

    function changeRole(address _stakeholder, Role _newRole) external onlyOwner {
        require(stakeholders[_stakeholder].isActive, "Stakeholder not active");
        Role oldRole = stakeholders[_stakeholder].role;
        stakeholders[_stakeholder].role = _newRole;

        roleMembers[_newRole].push(_stakeholder);

        emit RoleChanged(_stakeholder, oldRole, _newRole);
    }

    function getStakeholder(address _stakeholder) external view returns (Stakeholder memory) {
        return stakeholders[_stakeholder];
    }

    function getRoleMembers(Role _role) external view returns (address[] memory) {
        return roleMembers[_role];
    }

    function isAuthorized(address _stakeholder, Role _role) external view returns (bool) {
        return stakeholders[_stakeholder].isActive && stakeholders[_stakeholder].role == _role;
    }
}