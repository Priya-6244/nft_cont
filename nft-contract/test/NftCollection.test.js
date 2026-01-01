const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NftCollection", function () {
  let nft, owner, addr1, addr2;
  const maxSupply = 5;
  const baseURI = "https://example.com/metadata/";

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    const NftCollection = await ethers.getContractFactory("NftCollection");
    nft = await NftCollection.deploy("MyNFT", "MNFT", maxSupply, baseURI);
    await nft.deployed();
  });

  it("should have correct name, symbol, maxSupply", async function () {
    expect(await nft.name()).to.equal("MyNFT");
    expect(await nft.symbol()).to.equal("MNFT");
    expect(await nft.maxSupply()).to.equal(maxSupply);
    expect(await nft.totalSupply()).to.equal(0);
  });

  it("only owner can mint", async function () {
    await expect(nft.connect(addr1).safeMint(addr1.address, 1)).to.be.revertedWith("Ownable: caller is not the owner");
    await nft.safeMint(addr1.address, 1);
    expect(await nft.ownerOf(1)).to.equal(addr1.address);
    expect(await nft.totalSupply()).to.equal(1);
  });

  it("cannot mint beyond max supply", async function () {
    for (let i = 1; i <= maxSupply; i++) { await nft.safeMint(owner.address, i); }
    await expect(nft.safeMint(owner.address, maxSupply + 1)).to.be.revertedWith("Max supply reached");
  });

  it("cannot mint existing tokenId", async function () {
    await nft.safeMint(owner.address, 1);
    await expect(nft.safeMint(owner.address, 1)).to.be.revertedWith("Token ID already exists");
  });

  it("should allow transfers and update balances", async function () {
    await nft.safeMint(owner.address, 1);
    await nft.transferFrom(owner.address, addr1.address, 1);
    expect(await nft.ownerOf(1)).to.equal(addr1.address);
    expect(await nft.balanceOf(owner.address)).to.equal(0);
    expect(await nft.balanceOf(addr1.address)).to.equal(1);
  });

  it("should support approvals and operator transfers", async function () {
    await nft.safeMint(owner.address, 1);
    await nft.approve(addr1.address, 1);
    await nft.connect(addr1).transferFrom(owner.address, addr2.address, 1);
    expect(await nft.ownerOf(1)).to.equal(addr2.address);
  });

  it("should pause and unpause minting", async function () {
    await nft.pause();
    await expect(nft.safeMint(owner.address, 1)).to.be.revertedWith("Pausable: paused");
    await nft.unpause();
    await nft.safeMint(owner.address, 1);
    expect(await nft.totalSupply()).to.equal(1);
  });

  it("tokenURI returns correct value", async function () {
    await nft.safeMint(owner.address, 42);
    expect(await nft.tokenURI(42)).to.equal(`${baseURI}42`);
  });

  it("events are emitted correctly", async function () {
    await expect(nft.safeMint(addr1.address, 1)).to.emit(nft, "Transfer").withArgs(ethers.constants.AddressZero, addr1.address, 1);
    await nft.approve(addr2.address, 1);
    await expect(nft.connect(addr2).transferFrom(addr1.address, owner.address, 1)).to.emit(nft, "Transfer").withArgs(addr1.address, owner.address, 1);
  });

  it("approximate gas check for mint+transfer", async function () {
    const tx = await nft.safeMint(owner.address, 1);
    const receipt = await tx.wait();
    expect(receipt.gasUsed.toNumber()).to.be.below(200000);
  });
});