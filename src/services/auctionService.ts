import { prisma } from "../lib/prisma";
import { ethers } from "ethers";

const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);
const privateKey = process.env.PRIVATE_KEY || "";
const wallet = new ethers.Wallet(privateKey, provider);

const contractABI = require("../utils/contractABI.json");
const contractAddress = process.env.CONTRACT_ADDRESS || "";
const contract = new ethers.Contract(contractAddress, contractABI, wallet);

let bidderNum = 0;
export class AuctionService {
  static async RegisterUserListItems(
    age: string,
    location: string,
    profession: string,
    talent: string,
    auctionItem: string
  ) {
    try {
      const userListItem = await prisma.userListItem.create({
        data: {
          age: Number(age),
          location: location,
          profession: profession,
          talent: talent,
          auctionItem: auctionItem,
        },
      });

      return userListItem;
    } catch (error) {
      console.error("Error during registering user list items:", error);
      throw new Error("Failed to register user list items");
    }
  }

  static async createAuction(data: any) {
    return await prisma.auctionNFT.create({
      data: {
        auctionId: data.auctionId,
        minBid: data.minBid,
        highestBid: data.minBid,
        endTime: data.endTime,
        metadataURI: data.metadataURI,
        bidderNum: 0,
        status: "ACTIVE",
      },
    });
  }

  static async updateAuction(data: any) {
    bidderNum++;
    return await prisma.auctionNFT.update({
      where: { auctionId: data.auctionId },
      data: {
        highestBid: data.highestBid,
        highestBidder: data.highestBidder,
        bidderNum: bidderNum,
        status: "ACTIVE",
      },
    });
  }

  static async endAuction(data: any) {
    return await prisma.auctionNFT.update({
      where: { auctionId: data.auctionId },
      data: {
        highestBidder: data.winner,
        metadataURI: data.finalMetadataURI,
        status: "COMPLETED",
      },
    });
  }
}

// export const createNftForSale = async (
//   metadataURI: string,
//   price: number,
//   recipients: string[],
//   percentages: number[]
// ) => {
//   try {
//     const priceInWei = ethers.parseEther(price.toString());
//     const tx = await contract.createSale(
//       metadataURI,
//       priceInWei,
//       recipients,
//       percentages
//     );

//     console.log("Transaction hash:", tx.hash);
//     const receipt = await tx.wait();
//     console.log("Transaction confirmed in block:", receipt.blockNumber);

//     return { txHash: tx.hash, receipt };
//   } catch (error: any) {
//     console.log("Error creating sale:", error);
//     return { error: error.message || "An unknown error occurred" };
//   }
// };

// export const buyNFT = async (saleId: string, finalMetaDataURI: string) => {
//   try {
//     const tx = await contract.buyNFT(saleId, finalMetaDataURI, {
//       value: ethers.parseEther("price"),
//     });

//     await tx.wait();

//     return { success: true, txHash: tx.hash };
//   } catch (error: any) {
//     console.log("Error buying NFT:", error);
//     return { success: false, error: error.message };
//   }
// };

// export const createAuction = async (
//   metadataURI: string,
//   minBid: string,
//   duration: number
// ) => {
//   try {
//     const tx = await contract.createAuction(
//       metadataURI,
//       ethers.parseEther(minBid),
//       duration
//     );

//     await tx.wait();

//     return { success: true, txHash: tx.hash };
//   } catch (error: any) {
//     console.log("Error Creating Auction:", error);
//     return { success: false, error: error.message };
//   }
// };

// export const placeBid = async (auctionId: string, bidAmount: string) => {
//   try {
//     const tx = await contract.placeBid(auctionId, {
//       value: ethers.parseEther(bidAmount),
//     });

//     await tx.wait();

//     return { success: true, txHash: tx.hash };
//   } catch (error: any) {
//     console.log("Error Placing Bid:", error);
//     return { success: false, error: error.message };
//   }
// };
