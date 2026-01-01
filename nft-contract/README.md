# NftCollection

## Overview
ERC-721 NFT smart contract with admin-only minting, max supply, token URI metadata, pausable minting, and full transfer/approval support.

## Project Structure
```
contracts/
  NftCollection.sol
test/
  NftCollection.test.js
package.json
hardhat.config.js
Dockerfile
.dockerignore
README.md
```

## Docker
Build: `docker build -t nft-contract .`
Run tests: `docker run nft-contract`

All tests run automatically inside container; no manual setup required.
Solidity: 0.8.20
Hardhat toolchain
OpenZeppelin ERC721 base used
Max supply enforced via constructor
