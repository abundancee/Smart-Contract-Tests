import { expect } from "chai";
import { ethers } from "hardhat";

describe("PropertyManagement", function () {
  async function deployFixture() {
    const [owner, buyer] = await ethers.getSigners();

    const initialSupply = ethers.parseUnits("1000000", 18);

    const ERC20 = await ethers.getContractFactory("contracts/ERC20.sol:ERC20");
    const token = await ERC20.deploy("Property Token", "PTK", 18, initialSupply) as any;
    await token.waitForDeployment();

    const PropertyManagement = await ethers.getContractFactory("PropertyManagement");
    const propertyManagement = await PropertyManagement.deploy(await token.getAddress());
    await propertyManagement.waitForDeployment();

    return { owner, buyer, token, propertyManagement };
  }

  it("sets constructor state", async function () {
    const { owner, token, propertyManagement } = await deployFixture();

    expect(await propertyManagement.owner()).to.equal(owner.address);
    expect(await propertyManagement.token()).to.equal(await token.getAddress());
  });

  it("creates and removes property", async function () {
    const { propertyManagement } = await deployFixture();

    await propertyManagement.createProperty("Villa", "Lagos", 500n);

    expect(await propertyManagement.propertyCount()).to.equal(1n);
    const created = await propertyManagement.properties(1);
    expect(created.exists).to.equal(true);
    expect(created.name).to.equal("Villa");

    await propertyManagement.removeProperty(1);

    const removed = await propertyManagement.properties(1);
    expect(removed.exists).to.equal(false);
  });

  it("buys property using tokens", async function () {
    const { owner, buyer, token, propertyManagement } = await deployFixture();

    const price = 300n;
    await propertyManagement.createProperty("Duplex", "Abuja", price);

    await token.connect(owner).transfer(buyer.address, price);
    await token.connect(buyer).approve(await propertyManagement.getAddress(), price);

    await propertyManagement.connect(buyer).buyProperty(1);

    const property = await propertyManagement.properties(1);
    expect(property.owner).to.equal(buyer.address);
    expect(await token.balanceOf(buyer.address)).to.equal(0n);
  });
});
