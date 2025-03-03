import { prisma } from "../lib/prisma";
import { ethers } from "ethers";
import { AuctionStatus } from "@prisma/client";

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

  /**
   * Creates a new auction. This function first creates or updates the NFT associated
   * with the auction, then checks if an auction with this NFT already exists. If one
   * does, it throws an error. Otherwise, it creates the auction with a unique token ID.
   * @param data An object containing the necessary data to create the auction.
   * @returns The newly created auction.
   */
  static async createAuction(data: any) {
    // // First create or update the NFT
    // const nft = await prisma.nFT.upsert({
    //   where: {
    //     tokenId: data.tokenId.toString()
    //   },
    //   update: {},
    //   create: {
    //     tokenId: data.tokenId.toString(),
    //     creatorId: data.creatorId || data.tokenId.toString(),
    //     title: "",
    //     description: "",
    //   }
    // });

    // // Generate a unique auction token ID
    // const uniqueTokenId = `${data.tokenId}-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;

    // // Check if an auction with this NFT already exists
    // const existingAuction = await prisma.nFTAuction.findFirst({
    //   where: {
    //     nftId: nft.id,
    //     status: {
    //       in: [AuctionStatus.PENDING, AuctionStatus.ACTIVE]
    //     }
    //   }
    // });

    // if (existingAuction) {
    //   throw new Error(`An active auction already exists for NFT ${nft.id}`);
    // }

    const nFTAuction = await prisma.nFTAuction.create({
      data: {
        tokenId: data.tokenId.toString(),
        minBid: data.minBid,
        currentBid: data.minBid,
        endTime: data.endTime,
        metadataURI: data.metadataURI,
        status: AuctionStatus.ACTIVE,
        isActive: true
      },
    });
    // Create the auction with the unique token ID
    await prisma.nFT.create({
      data: {
        nFTAuctionId: nFTAuction.id,
        title: "",
        description: "",
      }
    })

    return nFTAuction
  }

  static async updateAuction(data: any) {
    try {
      console.log("update auction called data:", data);

      return prisma.$transaction(async (prisma) => {
        // update the auction
        const updatedAuction = await prisma.nFTAuction.update({
          where: { tokenId: data.auctionId },
          data: {
            currentBid: data.highestBid,
            highestBid: data.highestBid,
            highestBidder: data.highestBidder,
            bidderNum: bidderNum,
            totalBids: { increment: 1 },
            status: AuctionStatus.ACTIVE,
          },
        });
        console.log("updateAuction highestBidder:", updatedAuction.highestBidder);
        console.log("data highestBidder:", data.highestBidder);

        if (updatedAuction.highestBidder === data.highestBidder) {
          console.log("update bid record");
          await prisma.bid.updateMany({
            where: {
              nFTAuctionId: updatedAuction.id,
              bidder: data.highestBidder
            },
            data: {
              amount: data.highestBid,
            },
          })
        } else {
          // create new bid record
          console.log("create new bid record");
          await prisma.bid.create({
            data: {
              nFTAuctionId: updatedAuction.id,
              bidder: data.highestBidder,
              amount: data.highestBid,
              status: 'WINNING',
              txHash: data.txHash,
            },
          });
        }
        // update previous winning bid to OUTBID status if it exists
        if (updatedAuction.highestBidder !== data.highestBidder) {
          await prisma.bid.updateMany({
            where: {
              nFTAuctionId: updatedAuction.id,
              status: 'WINNING',
            },
            data: {
              status: 'OUTBID',
            },
          });
        }

        return updatedAuction;
      });
    } catch (error) {
      if (error.code === 'P2028') {
        // Retry logic for transaction timeout
        console.log('Transaction timeout, retrying...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        return AuctionService.updateAuction(data);
      }
      throw error;
    }
  }

  static async endAuction(data: any) {
    try {
      const { auctionId, finalMetadataURI } = data;

      // 1. Validate the auction state
      const auction = await prisma.nFTAuction.findUnique({
        where: { tokenId: auctionId.toString() },
        include: {
          bids: {
            orderBy: { amount: 'desc' },
            take: 1,
          }
        },
      });

      if (!auction) {
        throw new Error('Auction not found');
      }

      // 2. Check if auction can be ended
      if (auction.status === AuctionStatus.ENDED) {
        throw new Error('Auction has already ended');
      }

      // 3. Get the winning bid
      const winningBid = auction.bids[0];

      // 4. Update auction status and related data
      const updatedAuction = await prisma.$transaction(async (prisma) => {
        // Update auction status
        const updatedAuction = await prisma.nFTAuction.update({
          where: { tokenId: auctionId },
          data: {
            status: AuctionStatus.ENDED,
            endedAt: new Date(),
            winner: winningBid?.bidder,
            winningBid: winningBid?.amount,
            isActive: false,
            metadataURI: finalMetadataURI,
          },
        });

        if (winningBid) {
          // Update winning bid status
          await prisma.bid.update({
            where: { id: winningBid.id },
            data: {
              status: 'WON'
            }
          });
        }

        return updatedAuction;
      });

      // 5. Return success response
      return {
        success: true,
        message: 'Auction completed successfully',
        data: {
          auction: updatedAuction,
          winningBid: winningBid || null,
        },
      };

    } catch (error) {
      console.error('Error completing auction:', error);
      return {
        success: false,
        message: 'Failed to complete auction',
        error: error.message,
      };
    }
  }

  static async getAllAuctionTimeDetails() {
    try {
      const auctions = await prisma.auction.findMany({
        select: {
          id: true,
          video_content: true,
          start_date: true,
          start_time: true,
          timezone: true
        }
      });

      console.log("Auctions:", auctions);

      return {
        success: true,
        data: auctions.map(auction => ({
          id: auction.id,
          videoContent: auction.video_content,
          startDate: auction.start_date,
          startTime: auction.start_time,
          timezone: auction.timezone
        }))
      };

    } catch (error) {
      console.error('Error fetching auction time details:', error);
      return {
        success: false,
        message: 'Failed to fetch auction time details',
        error: error.message
      };
    }
  }

  static async getNFTsForBidderServices() {
    try {
      const nfts = await prisma.nFTAuction.findMany({
        include: {
          nft: {
            include: {
              additionalMetadata: {
                include: {
                  wallets: true
                }
              },
              assets: {
                include: {
                  nFTRoyalty: true
                }
              }
            }
          },
          bids: true,
        }
      });

      return {
        success: true,
        data: nfts
      };

    } catch (error) {
      console.error('Error fetching nft data:', error);
      return {
        success: false,
        message: 'Failed to fetch nft data',
        error: error.message
      };
    }
  }

  static async getNFTsForCreatorServices() {
    try {
      const nfts = await prisma.nFTAuction.findMany({
        include: {
          nft: {
            include: {
              assets: true,
            }
          },
        }
      });

      return {
        success: true,
        data: nfts
      };

    } catch (error) {
      console.error('Error fetching nft data:', error);
      return {
        success: false,
        message: 'Failed to fetch nft data',
        error: error.message
      };
    }
  }

  static async saveLiveVideoIpfsUrl(nftTokenId: string, ipfsUrl: string) {
    try {
      console.log("======== Saving live video IPFS URL for nftTokenId:", nftTokenId, "with IPFS URL:", ipfsUrl);

      const nft_auction = await prisma.nFTAuction.findUnique({
        where: {
          tokenId: nftTokenId
        },
        select: {
          id: true,
        }
      })

      if (!nft_auction) {
        return {
          success: false,
          message: 'NFT auction not found',
        };
      }

      const nft = await prisma.nFT.findMany({
        where: {
          nFTAuctionId: nft_auction.id
        },
        select: {
          id: true,
        }
      })

      if (nft.length === 0) {
        return {
          success: false,
          message: 'No nfts found for this auction',
        };
      }

      const nft_assets = await prisma.nFTAsset.findMany({
        where: {
          nftId: nft[0].id
        },
        select: {
          id: true,
          type: true,
          url: true
        }
      });

      const inception_agreement_url = "https://fuchsia-necessary-ox-906.mypinata.cloud/ipfs/QmXc1cjEQQFhMy6u2aLKMejuWDxBHMoJuE3FoPYnfEeh8Q";

      for (const asset of nft_assets) {
        if (asset.type === "video" || asset.type === "audio") {
          await prisma.nFTAsset.update({
            where: {
              id: asset.id
            },
            data: {
              url: ipfsUrl
            }
          });
        } else if (asset.type === "copyright") {
          await prisma.nFTAsset.update({
            where: {
              id: asset.id
            },
            data: {
              url: inception_agreement_url
            }
          });
        }
      }

      return {
        success: true,
        data: nft_assets
      };
    } catch (error) {
      console.error("Error saving live video IPFS URL:", error);
      return {
        success: false,
        message: "Failed to save live video IPFS URL",
        error: error.message
      };
    }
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
