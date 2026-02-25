import { expect } from "chai";
import { ethers, network } from "hardhat";

const TOKEN_ADDRESS = "0xDf377902d015e7dA5d60190073cA20B370b97BFE";
const ALWAYS_TRUE_RETURN_CODE = "0x600160005260206000f3";

describe("SchoolManagement", function () {
  async function deployFixture() {
    const [owner, caller, student, staff] = await ethers.getSigners();

    await network.provider.send("hardhat_setCode", [TOKEN_ADDRESS, ALWAYS_TRUE_RETURN_CODE]);

    const SchoolManagement = await ethers.getContractFactory("SchoolManagement");
    const schoolManagement = await SchoolManagement.deploy(100n, 200n, 300n, 400n);
    await schoolManagement.waitForDeployment();

    return { owner, caller, student, staff, schoolManagement };
  }

  it("updates school fee and reads level mapping", async function () {
    const { schoolManagement } = await deployFixture();

    await schoolManagement.updateSchoolFee(100, 150);

    expect(await schoolManagement.levelToSchoolFee(100)).to.equal(150n);
  });

  it("registers student and reads student lists", async function () {
    const { caller, student, schoolManagement } = await deployFixture();

    await schoolManagement.connect(caller).registerStudent(student.address, "Jane Doe", 100);

    const studentRecord = await schoolManagement.getStudent(student.address);
    const allStudents = await schoolManagement.getAllStudents();

    expect(studentRecord.account).to.equal(student.address);
    expect(studentRecord.paymentStatus).to.equal(true);
    expect(allStudents.length).to.equal(1);
  });

  it("registers staff, pays staff, and reads staff lists", async function () {
    const { staff, schoolManagement } = await deployFixture();

    await schoolManagement.registerStaff(staff.address, "John Smith", "Teacher");
    await schoolManagement.payStaff(staff.address, 50n);

    const staffRecord = await schoolManagement.getStaff(staff.address);
    const allStaff = await schoolManagement.getAllStaffs();

    expect(staffRecord.account).to.equal(staff.address);
    expect(staffRecord.isPaid).to.equal(true);
    expect(staffRecord.totalPaid).to.equal(50n);
    expect(allStaff.length).to.equal(1);
  });

  it("returns contract EMCDS balance", async function () {
    const { schoolManagement } = await deployFixture();

    expect(await schoolManagement.getContractEMCDSBalance()).to.equal(1n);
  });
});
