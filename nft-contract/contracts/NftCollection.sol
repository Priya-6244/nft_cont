// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/Pausable.sol";

contract NftCollection is ERC721, Ownable, Pausable {

    uint256 public immutable maxSupply;
    uint256 public totalSupply;

    string private baseTokenURI;
    mapping(uint256 => string) private _tokenURIs;

    constructor(string memory name_, string memory symbol_, uint256 _maxSupply, string memory _baseURI) ERC721(name_, symbol_) {
        require(_maxSupply > 0, "Max supply must be > 0");
        maxSupply = _maxSupply;
        baseTokenURI = _baseURI;
    }

    function safeMint(address to, uint256 tokenId) external onlyOwner whenNotPaused {
        require(to != address(0), "Cannot mint to zero address");
        require(totalSupply < maxSupply, "Max supply reached");
        require(!_exists(tokenId), "Token ID already exists");
        _safeMint(to, tokenId);
        totalSupply += 1;
    }

    function setBaseURI(string memory _baseURI) external onlyOwner {
        baseTokenURI = _baseURI;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(_exists(tokenId), "ERC721Metadata: URI query for nonexistent token");
        string memory customURI = _tokenURIs[tokenId];
        if (bytes(customURI).length > 0) {
            return customURI;
        }
        return string(abi.encodePacked(baseTokenURI, _toString(tokenId)));
    }

    function setTokenURI(uint256 tokenId, string memory _tokenURI) external onlyOwner {
        require(_exists(tokenId), "Nonexistent token");
        _tokenURIs[tokenId] = _tokenURI;
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function _baseURI() internal view override returns (string memory) {
        return baseTokenURI;
    }

    function _toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) { return "0"; }
        uint256 temp = value;
        uint256 digits;
        while (temp != 0) { digits++; temp /= 10; }
        bytes memory buffer = new bytes(digits);
        while (value != 0) { digits -= 1; buffer[digits] = bytes1(uint8(48 + uint256(value % 10))); value /= 10; }
        return string(buffer);
    }
}