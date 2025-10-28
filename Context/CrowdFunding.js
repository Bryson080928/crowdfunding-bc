import React, { useState, useEffect } from "react";
import Web3Modal from "web3modal";
import { ethers, Contract } from "ethers";

// INTERNAL IMPORT
import { CrowdFundingABI, CrowdFundingAddress } from "./contants";

//---FETCHING SMART CONTRACT
const fetchContract = (signerOrProvider) =>
  new Contract(CrowdFundingAddress, CrowdFundingABI, signerOrProvider);

export const CrowdFundingContext = React.createContext();

export const CrowdFundingProvider = ({ children }) => {
  const titleData = "Crowd Funding Contract";
  const [currentAccount, setCurrentAccount] = useState("");

  // --- CREATE CAMPAIGN ---
  const createCampaign = async (campaign) => {
    const { title, description, amount, deadline } = campaign;
    const web3Modal = new Web3Modal();
    const connection = await web3Modal.connect();
    const provider = new ethers.BrowserProvider(connection);
    const signer = await provider.getSigner();
    const contract = fetchContract(signer);

    try {
      const transaction = await contract.createCampaign(
        currentAccount,
        title,
        description,
        ethers.parseUnits(amount, 18),
        new Date(deadline).getTime()
      );

      await transaction.wait();
      console.log("Contract Call Success", transaction);
    } catch (error) {
      console.error("Contract Call Failure", error);
    }
  };

  // --- GET ALL CAMPAIGNS ---
  const getCampaigns = async () => {
    const provider = new ethers.JsonRpcProvider("https://rpc.ankr.com/eth_sepolia/58de75075e05ed0c584df7e89dccbfefc8611e4523efe7ad8ed8a81f2625c21f");
    const contract = fetchContract(provider);

    const campaigns = await contract.getCampaigns();

    const parsedCampaigns = campaigns.map((campaign, i) => ({
      owner: campaign.owner,
      title: campaign.title,
      description: campaign.description,
      target: ethers.formatEther(campaign.target.toString()),
      deadline: Number(campaign.deadline),
      amountCollected: ethers.formatEther(campaign.amountCollected.toString()),
      pId: i,
    }));

    return parsedCampaigns;
  };

  // --- GET USER CAMPAIGNS ---
  const getUserCampaigns = async () => {
    const provider = new ethers.JsonRpcProvider("https://rpc.ankr.com/eth_sepolia/58de75075e05ed0c584df7e89dccbfefc8611e4523efe7ad8ed8a81f2625c21f");
    const contract = fetchContract(provider);

    const allCampaigns = await contract.getCampaigns();
    const accounts = await window.ethereum.request({
      method: "eth_accounts",
    });
    const currentUser = accounts[0];

    const filteredCampaigns = allCampaigns.filter(
      (campaign) => campaign.owner.toLowerCase() === currentUser.toLowerCase()
    );

    const userData = filteredCampaigns.map((campaign, i) => ({
      owner: campaign.owner,
      title: campaign.title,
      description: campaign.description,
      target: ethers.formatEther(campaign.target.toString()),
      deadline: Number(campaign.deadline),
      amountCollected: ethers.formatEther(campaign.amountCollected.toString()),
      pId: i,
    }));

    return userData;
  };

  // --- DONATE FUNCTION ---
  const donate = async (pId, amount) => {
    const web3Modal = new Web3Modal();
    const connection = await web3Modal.connect();
    const provider = new ethers.BrowserProvider(connection);
    const signer = await provider.getSigner();
    const contract = fetchContract(signer);

    const campaignData = await contract.donateToCampaign(pId, {
      value: ethers.parseEther(amount),
    });

    await campaignData.wait();
    location.reload();

    return campaignData;
  };

  // --- GET DONATIONS ---
  const getDonations = async (pId) => {
    const provider = new ethers.JsonRpcProvider("https://rpc.ankr.com/eth_sepolia/58de75075e05ed0c584df7e89dccbfefc8611e4523efe7ad8ed8a81f2625c21f");
    const contract = fetchContract(provider);

    const donations = await contract.getDonators(pId);
    const numberOfDonations = donations[0].length;

    const parsedDonations = [];

    for (let i = 0; i < numberOfDonations; i++) {
      parsedDonations.push({
        donator: donations[0][i],
        donation: ethers.formatEther(donations[1][i].toString()),
      });
    }

    return parsedDonations;
  };

  // --- CHECK IF WALLET IS CONNECTED ---
  const checkIfWalletConnected = async () => {
    try {
      if (!window.ethereum)
        return console.log("Install MetaMask");

      const accounts = await window.ethereum.request({
        method: "eth_accounts",
      });

      if (accounts.length) {
        setCurrentAccount(accounts[0]);
      } else {
        console.log("No Account Found");
      }
    } catch (error) {
      console.log("Something went wrong while connecting to wallet");
    }
  };

  useEffect(() => {
    checkIfWalletConnected();
  }, []);

  // --- CONNECT WALLET FUNCTION ---
  const connectWallet = async () => {
    try {
      if (!window.ethereum) return console.log("Install MetaMask");

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      setCurrentAccount(accounts[0]);
    } catch (error) {
      console.log("Error while connecting to wallet");
    }
  };

  return (
    <CrowdFundingContext.Provider
      value={{
        titleData,
        currentAccount,
        createCampaign,
        getCampaigns,
        getUserCampaigns,
        donate,
        getDonations,
        connectWallet,
      }}
    >
      {children}
    </CrowdFundingContext.Provider>
  );
};
