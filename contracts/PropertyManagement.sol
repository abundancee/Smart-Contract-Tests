// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract PropertyManagement {

    IERC20 public immutable token;
    address public owner;

    struct Property {
        string name;
        string location;
        uint256 price;
        address owner;
        bool exists;
    }
    
    mapping(uint256 => Property) public properties;
    uint256 public propertyCount;

    constructor(address _tokenAddress) {
        require(_tokenAddress != address(0), "Invalid token address");
        token = IERC20(_tokenAddress);
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    function createProperty(
        string memory _name,
        string memory _location,
        uint256 _price
    ) external onlyOwner {
        require(_price > 0, "Price must be greater than 0");

        propertyCount++;

        properties[propertyCount] = Property({
            name: _name,
            location: _location,
            price: _price,
            owner: msg.sender,
            exists: true
        });
    }

    function removeProperty(uint256 _propertyId) external onlyOwner {
        require(properties[_propertyId].exists, "Property does not exist");
        delete properties[_propertyId];
    }

    function buyProperty(uint256 _propertyId) external {
        Property storage property = properties[_propertyId];

        require(property.exists, "Property does not exist");
        require(property.owner != msg.sender, "You already own this property");

        address seller = property.owner;

        bool success = token.transferFrom(
            msg.sender,
            seller,
            property.price
        );

        require(success, "Token transfer failed");

        property.owner = msg.sender;
    }
}