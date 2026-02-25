// This setup uses Hardhat Ignition to manage smart contract deployments.
// Learn more about it at https://v2.hardhat.org/ignition

import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const PropertyManagementModule = buildModule("PropertyManagementModule", (m) => {
  const tokenAddress = m.getParameter("tokenAddress");

  const propertyManagement = m.contract("PropertyManagement", [tokenAddress]);
  return { propertyManagement };
});

export default PropertyManagementModule;