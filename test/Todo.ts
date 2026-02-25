import { expect } from "chai";
import { ethers } from "hardhat";

describe("Todo", function () {
  async function deployFixture() {
    const Todo = await ethers.getContractFactory("Todo");
    const todo = await Todo.deploy();
    await todo.waitForDeployment();

    return { todo };
  }

  it("creates and reads tasks", async function () {
    const { todo } = await deployFixture();

    await todo.createTask("Learn Hardhat");

    const allTasks = await todo.getAllTasks();
    const firstTask = await todo.tasks(0);

    expect(allTasks.length).to.equal(1);
    expect(allTasks[0].id).to.equal(1);
    expect(allTasks[0].title).to.equal("Learn Hardhat");
    expect(firstTask.title).to.equal("Learn Hardhat");
  });

  it("marks task complete", async function () {
    const { todo } = await deployFixture();

    await todo.createTask("Task 1");
    await todo.markComplete(1);

    const allTasks = await todo.getAllTasks();
    expect(allTasks[0].isComplete).to.equal(true);
    expect(allTasks[0].timeCompleted).to.be.greaterThan(0n);
  });

  it("updates task title", async function () {
    const { todo } = await deployFixture();

    await todo.createTask("Old Title");
    await todo.updateTask(1, "New Title");

    const allTasks = await todo.getAllTasks();
    expect(allTasks[0].title).to.equal("New Title");
  });

  it("deletes a task", async function () {
    const { todo } = await deployFixture();

    await todo.createTask("Task A");
    await todo.createTask("Task B");
    await todo.deleteTask(1);

    const allTasks = await todo.getAllTasks();
    expect(allTasks.length).to.equal(1);
    expect(allTasks[0].title).to.equal("Task B");
  });
});
