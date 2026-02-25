// This setup uses Hardhat Ignition to manage smart contract deployments.
// Learn more about it at https://v2.hardhat.org/ignition

import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const SchoolManagementModule = buildModule("SchoolManagementModule", (m) => {
  const fee100Level = m.getParameter("fee100Level", 100n);
  const fee200Level = m.getParameter("fee200Level", 200n);
  const fee300Level = m.getParameter("fee300Level", 300n);
  const fee400Level = m.getParameter("fee400Level", 400n);

  const schoolManagement = m.contract("SchoolManagement", [
    fee100Level,
    fee200Level,
    fee300Level,
    fee400Level,
  ]);
  return { schoolManagement };
});

export default SchoolManagementModule;