import { expect } from "chai";
import { ethers } from "hardhat";

describe("SaveAsset", function () {
	async function deployFixture() {
		const [owner, user1, user2] = await ethers.getSigners();

		const initialSupply = ethers.parseUnits("1000000", 18);

		const ERC20 = await ethers.getContractFactory("ERC20");
		const token = await ERC20.deploy("Test Token", "TTK", 18, initialSupply);
		await token.waitForDeployment();

		const SaveAsset = await ethers.getContractFactory("SaveAsset");
		const saveAsset = await SaveAsset.deploy(await token.getAddress()) as any;
		await saveAsset.waitForDeployment();

		return { owner, user1, user2, token, saveAsset };
	}

	describe("ETH functions", function () {
		it("deposit: stores ETH savings and emits event", async function () {
			const { user1, saveAsset } = await deployFixture();
			const amount = ethers.parseEther("1");

			await expect(saveAsset.connect(user1).deposit({ value: amount }))
				.to.emit(saveAsset, "DepositSuccessful")
				.withArgs(user1.address, amount);

			expect(await saveAsset.connect(user1).getUserSavings()).to.equal(amount);
			expect(await saveAsset.getContractBalance()).to.equal(amount);
		});

		it("deposit: reverts on zero value", async function () {
			const { user1, saveAsset } = await deployFixture();

			await expect(saveAsset.connect(user1).deposit({ value: 0n })).to.be.revertedWith(
				"Can't deposit zero value"
			);
		});

		it("withdraw: sends ETH back and updates savings", async function () {
			const { user1, saveAsset } = await deployFixture();
			const depositAmount = ethers.parseEther("1");
			const withdrawAmount = ethers.parseEther("0.4");

			await saveAsset.connect(user1).deposit({ value: depositAmount });

			await expect(saveAsset.connect(user1).withdraw(withdrawAmount))
				.to.emit(saveAsset, "WithdrawalSuccessful")
				.withArgs(user1.address, withdrawAmount, "0x");

			expect(await saveAsset.connect(user1).getUserSavings()).to.equal(depositAmount - withdrawAmount);
			expect(await saveAsset.getContractBalance()).to.equal(depositAmount - withdrawAmount);
		});

		it("withdraw: reverts when user has no savings", async function () {
			const { user1, saveAsset } = await deployFixture();

			await expect(saveAsset.connect(user1).withdraw(ethers.parseEther("0.1"))).to.be.revertedWith(
				"Insufficient funds"
			);
		});

		it("getContractBalance: returns total ETH in contract", async function () {
			const { user1, user2, saveAsset } = await deployFixture();
			const amount1 = ethers.parseEther("0.7");
			const amount2 = ethers.parseEther("0.3");

			await saveAsset.connect(user1).deposit({ value: amount1 });
			await saveAsset.connect(user2).deposit({ value: amount2 });

			expect(await saveAsset.getContractBalance()).to.equal(amount1 + amount2);
		});
	});

	describe("ERC20 functions", function () {
		it("depositERC20: deposits tokens and emits event", async function () {
			const { owner, user1, token, saveAsset } = await deployFixture();
			const amount = ethers.parseUnits("150", 18);

			await token.connect(owner).transfer(user1.address, amount);
			await token.connect(user1).approve(await saveAsset.getAddress(), amount);

			await expect(saveAsset.connect(user1).depositERC20(amount))
				.to.emit(saveAsset, "DepositSuccessful")
				.withArgs(user1.address, amount);

			expect(await saveAsset.connect(user1).getErc20SavingsBalance()).to.equal(amount);
			expect(await token.balanceOf(await saveAsset.getAddress())).to.equal(amount);
		});

		it("depositERC20: reverts on zero amount", async function () {
			const { user1, saveAsset } = await deployFixture();

			await expect(saveAsset.connect(user1).depositERC20(0n)).to.be.revertedWith("Can't send zero value");
		});

		it("depositERC20: reverts when user token balance is too low", async function () {
			const { user1, saveAsset } = await deployFixture();
			const amount = ethers.parseUnits("1", 18);

			await expect(saveAsset.connect(user1).depositERC20(amount)).to.be.revertedWith("Insufficient funds");
		});

		it("withdrawERC20: sends tokens back and updates savings", async function () {
			const { owner, user1, token, saveAsset } = await deployFixture();
			const depositAmount = ethers.parseUnits("200", 18);
			const withdrawAmount = ethers.parseUnits("80", 18);

			await token.connect(owner).transfer(user1.address, depositAmount);
			await token.connect(user1).approve(await saveAsset.getAddress(), depositAmount);
			await saveAsset.connect(user1).depositERC20(depositAmount);

			await expect(saveAsset.connect(user1).withdrawERC20(withdrawAmount))
				.to.emit(saveAsset, "WithdrawalSuccessful")
				.withArgs(user1.address, withdrawAmount, "0x");

			expect(await saveAsset.connect(user1).getErc20SavingsBalance()).to.equal(depositAmount - withdrawAmount);
			expect(await token.balanceOf(user1.address)).to.equal(withdrawAmount);
		});

		it("withdrawERC20: reverts on zero amount", async function () {
			const { user1, saveAsset } = await deployFixture();

			await expect(saveAsset.connect(user1).withdrawERC20(0n)).to.be.revertedWith("Can't send zero value");
		});

		it("withdrawERC20: reverts when savings are insufficient", async function () {
			const { user1, saveAsset } = await deployFixture();

			await expect(saveAsset.connect(user1).withdrawERC20(ethers.parseUnits("1", 18))).to.be.revertedWith(
				"Not enough savings"
			);
		});
	});
});