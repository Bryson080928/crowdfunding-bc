const hre = require("hardhat");

async function main() {
  // Get the contract factory
  const CrowdFunding = await hre.ethers.getContractFactory("CrowdFunding");

  // Deploy the contract
  const crowdFunding = await CrowdFunding.deploy();

  // Wait for deployment to complete
  await crowdFunding.waitForDeployment();

  // Get the deployed address
  const address = await crowdFunding.getAddress();

  console.log(`CrowdFunding contract deployed to: ${address}`);
}

// Run the script
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

