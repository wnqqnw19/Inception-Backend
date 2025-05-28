import { AuctionService } from "../services/auctionService";
import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { ethers } from "ethers";

import fs from "fs";
import path from "path";
import { AuctionStatus } from "@prisma/client";

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const privateKey = process.env.PRIVATE_KEY || "";
const wallet = new ethers.Wallet(privateKey, provider);

const contractABI = require("../utils/contractABI.json");
const contractAddress = process.env.CONTRACT_ADDRESS || "";
const contract = new ethers.Contract(contractAddress, contractABI, wallet);

const baseMetadataURI = "https://gateway.pinata.cloud/ipfs";
// How to get data from pinata using cid
// https://gateway.pinata.cloud/ipfs/<CID>
// const nftCID = "";
// const metadataURI = `${baseMetaDataURI}/${nftCID}`;

type newGroup = {
  groupId: number;
  price: string;
  asset: { id: number }[];
};

type Data = {
  auctionId: number;
  video_type: number;
  video_content: string;
  firstName: string;
  lastName: string;
  start_date: string;
  start_time: string;
  timezone: string;
  live_duration: number;
  bidding_duration: {
    value: number;
    unit: string;
  };
  groups: newGroup[];
};

type Asset = {
  id: number;
  title: string;
  exclusive: string;
  transferrable: string;
  license: string;
  term: string;
  copyright: string;
  royalty: string;
  royaltyId: number; // Add this line to the type definition
};

type UpcomingGroup = {
  groupId: string | number;
  priceType: string;
  priceUnit: string;
  price: string;
  wallets: { address: string; percentage: string }[];
  asset: Asset[];
};

type UpcomingData = {
  auctionId: number;
  video_type: number;
  video_content: string;
  subContent: string[];
  start_Date: string;
  start_Time: string;
  timezone: string;
  live_duration: number;
  bidding_duration: {
    value: number;
    unit: string;
  };
  groups: UpcomingGroup[];
};

export const saveOptionalListItemsController = async (
  req: Request,
  res: Response
) => {
  const { age, location, profession, talent, auctionItem } = req.body;

  try {
    const sanitizedData = {
      age: age ? age.toString() : null,
      location: location || null,
      profession: profession || null,
      talent: talent || null,
      auctionItem: auctionItem || null,
    };

    const userListItem = AuctionService.RegisterUserListItems(
      sanitizedData.age,
      sanitizedData.location,
      sanitizedData.profession,
      sanitizedData.talent,
      sanitizedData.auctionItem
    );

    res
      .status(201)
      .json({ message: "Auction created successfully.", userListItem });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Failed to create Auction" });
  }
};

// export const saveAuctionSummaryController = async (req: Request, res: Response) => {
//   const { userId, auctionId, groupId, assetCount } = req.body;

//   if (!userId || !auctionId) {
//     res.status(400).json({ success: false, message: "userId and auctionId are required" });
//     return;
//   }

//   try {
//     const summary = await prisma.auctionGroupAssetSummary.create({
//       data: {
//         userId: userId,
//         auctionId: auctionId,
//         groupId: groupId,
//         assetCount: assetCount
//       }
//     })

//     console.log("Saved Summary:", summary);

//     res.status(200).json({ success: true, message: "Successfully saved auction summary!" });
//   } catch (err: any) {
//     console.error("Error saving summary:", err);
//     res.status(500).json({ success: false, message: "Server error" });
//   }
// }

export const createAuctionController = async (req: Request, res: Response) => {
  try {
    const {
      userId,
      token,
      walletAddress,
      videoType,
      videoContent,
      subContent,
      groups,
      startDate,
      startTime,
      timeZone,
      liveDuration,
      biddingDuration,
      reminders,
    } = req.body;

    console.log("------ process in creating auction ------------");
    console.log(JSON.stringify(req.body, null, 2));
    console.log("------  ------------");

    const parseUserId = parseInt(userId, 10);
    if (isNaN(parseUserId)) {
      res.status(400).json({ error: "Invalid user Id" });
      return;
    }

    const biddingDurationRecord = await prisma.biddingDuration.create({
      data: {
        value: biddingDuration.value,
        unit: biddingDuration.unit,
      },
    });
    console.log("------  Bidding Duration Created ----------- ID:", biddingDurationRecord.id,);
    const auction = await prisma.auction.create({
      data: {
        userId: parseUserId,
        token: token,
        userWalletAddress: walletAddress,
        video_type: videoType,
        video_content: videoContent,
        sub_content: subContent,
        start_date: startDate,
        start_time: startTime,
        timezone: timeZone,
        live_duration: liveDuration,
        biddingDurationId: biddingDurationRecord.id,
        status: "PENDING",
      },
      include: {
        bidding_duration: true,
      },
    });

    const auctionId = auction.id.toString();
    console.log("------  Auction Created ----------- ID:", auctionId);

    for (const group of groups) {
      const groupRecord = await prisma.group.create({
        data: {
          groupId: group.groupId?.toString() || "1",
          priceType: group.priceType || "",
          priceUnit: group.priceUnit || "USD",
          price: group.price || "0",
          auctionId: auction.id,
        },
      });

      for (const asset of group.assets) {
        await prisma.asset.create({
          data: {
            title: asset.title,
            exclusive: asset.exclusive || "",
            transferrable: asset.transferrable || "",
            license: asset.license || "",
            term: asset.term || "",
            copyright: asset.copyright || "",
            royalty: asset.royalty || "",
            groupId: groupRecord.id,
            auctionId: auction.id,
          },
        });
      }

      for (const wallet of group.wallets) {
        await prisma.wallet.create({
          data: {
            auctionId: auction.id,
            address: wallet.address,
            percentage: wallet.percentage.toString(),
            groupId: groupRecord.id,
          },
        });
      }

      await prisma.auctionGroupAssetSummary.create({
        data: {
          auctionId: auctionId,
          userId: parseUserId,
          groupId: parseInt(group.groupId?.toString() || "1", 10),
          assetCount: group.assets.length,
        },
      });
    }

    for (const reminder of reminders) {
      await prisma.reminder.create({
        data: {
          time: reminder.time,
          unit: reminder.unit,
          auctionId: auction.id,
        },
      });
    }
    res
      .status(201)
      .json({ message: "Auction created successfully", auctionId: auction.id });
  } catch (error) {
    console.error("Error creating auction:", error);
    res.status(500).json({ error: "Failed to create auction" });
  }
};

// export const getAssetsForSummaryController = async (
//   req: Request,
//   res: Response
// ) => {
//   try {
//     const { token } = req.body;

//     if (!token) {
//       res.status(400).json({ error: "Token is required" });
//     }

//     const assets = await prisma.asset.findMany({
//       where: {
//         auction: {
//           token,
//         },
//       },
//       orderBy: {
//         createdAt: 'desc',
//       },
//       // take: 1,
//       include: {
//         group: {
//           include: {
//             wallets: true,
//           },
//         },
//         auction: {
//           include: {
//             bidding_duration: true,
//           },
//         },
//       },
//     });

//     console.log("summary asset:", assets)

//     if (assets.length === 0) {
//       res.status(404).json({ message: "No assets found for the given token" });
//     }

//     // Process and structure the data for the frontend
//     const formattedAssets = assets.map((asset: any) => ({
//       id: asset.id,
//       title: asset.title,
//       exclusive: asset.exclusive,
//       transferrable: asset.transferrable,
//       license: asset.license,
//       term: asset.term,
//       copyright: asset.copyright,
//       royalty: asset.royalty,
//       // groupId: asset.groupId,
//       groupId: asset.group?.groupId,
//       group: {
//         // groupId: asset.group?.groupId,
//         priceType: asset.group?.priceType,
//         priceUnit: asset.group?.priceUnit,
//         price: asset.group?.price,
//         wallets: asset.group?.wallets.map((wallet: any) => ({
//           address: wallet.address,
//           percentage: wallet.percentage,
//         })),
//       },
//       auction: asset.auction
//         ? {
//           token: asset.auction.token,
//           video_type: asset.auction.video_type,
//           video_content: asset.auction.video_content,
//           sub_content: asset.auction.sub_content,
//           start_date: asset.auction.start_date,
//           start_time: asset.auction.start_time,
//           timezone: asset.auction.timezone,
//           live_duration: asset.auction.live_duration,
//           bidding_duration: {
//             value: asset.auction.bidding_duration?.value,
//             unit: asset.auction.bidding_duration?.unit,
//           },
//         }
//         : null,
//     }));

//     res.status(200).json({
//       message: "Assets fetched successfully!",
//       data: formattedAssets,
//     });
//   } catch (error: any) {
//     console.error("Error fetching assets:", error.message);
//     res.status(500).json({ error: "Failed to fetch assets" });
//   }
// };

export const getAssetsForSummaryController = async (
  req: Request,
  res: Response
) => {
  try {
    const { token, userId } = req.body;

    if (!token) {
      res.status(400).json({ error: "Token is required" });
      return;
    }

    const parseUserId = parseInt(userId, 10);
    if (isNaN(parseUserId)) {
      res.status(400).json({ error: "Invalid user Id" });
      return;
    }

    const summary_info = await prisma.auctionGroupAssetSummary.findMany({
      where: {
        userId: parseUserId,
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 1,
      select: {
        auctionId: true,
      }
    })

    const latestAuctionId = parseInt(summary_info[0].auctionId, 10);

    const assets = await prisma.asset.findMany({
      where: {
        auctionId: latestAuctionId,
      },
      include: {
        group: {
          include: {
            wallets: true,
          },
        },
        auction: {
          include: {
            bidding_duration: true,
          },
        },
      },
    });

    if (assets.length === 0) {
      res.status(404).json({ message: "No assets found for the given token" });
      return;
    }

    // Extract auction info from the first asset (they all share the same auction)
    const auction = assets[0].auction
      ? {
        token: assets[0].auction.token,
        video_type: assets[0].auction.video_type,
        video_content: assets[0].auction.video_content,
        sub_content: assets[0].auction.sub_content,
        start_date: assets[0].auction.start_date,
        start_time: assets[0].auction.start_time,
        timezone: assets[0].auction.timezone,
        live_duration: assets[0].auction.live_duration,
        bidding_duration: {
          value: assets[0].auction.bidding_duration?.value,
          unit: assets[0].auction.bidding_duration?.unit,
        },
      }
      : null;

    // Group assets by groupId
    const groupMap = new Map<number, any>();

    for (const asset of assets) {
      const groupId = Number(asset.group?.groupId);
      if (groupId === undefined) continue;

      if (!groupMap.has(groupId)) {
        groupMap.set(groupId, {
          groupId,
          priceType: asset.group?.priceType,
          priceUnit: asset.group?.priceUnit,
          price: asset.group?.price,
          wallets: asset.group?.wallets.map((wallet) => ({
            address: wallet.address,
            percentage: Number(wallet.percentage),
          })),
          assets: [],
        });
      }

      groupMap.get(groupId).assets.push({
        id: asset.id,
        title: asset.title,
        exclusive: asset.exclusive,
        transferrable: asset.transferrable,
        license: asset.license,
        term: asset.term || null,
        copyright: asset.copyright || null,
        royalty: asset.royalty,
      });
    }

    const groupedData = {
      auction,
      groups: Array.from(groupMap.values()),
    };

    res.status(200).json({
      message: "Assets fetched successfully!",
      data: groupedData,
    });
  } catch (error: any) {
    console.error("Error fetching assets:", error.message);
    res.status(500).json({ error: "Failed to fetch assets" });
  }
};

export const getDataForUpcomingController = async (
  req: Request,
  res: Response
) => {
  try {
    const { token, userId } = req.body;

    if (!token) {
      res.status(400).json({ error: "Token is required" });
      return;
    }

    const parseUserId = parseInt(userId, 10);
    if (isNaN(parseUserId)) {
      res.status(400).json({ error: "Invalid user Id" });
      return;
    }

    const summary_info = await prisma.auctionGroupAssetSummary.findMany({
      where: {
        userId: parseUserId,
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 1,
      select: {
        auctionId: true,
      }
    })

    const latestAuctionId = parseInt(summary_info[0].auctionId, 10);

    const assets = await prisma.asset.findMany({
      where: {
        auctionId: latestAuctionId,
      },
      include: {
        group: {
          include: {
            wallets: true,
          },
        },
        auction: {
          include: {
            bidding_duration: true,
          },
        },
      },
    });


    if (!assets || assets.length === 0) {
      res.status(404).json({ message: "No assets found for the given token" });
    }

    const groupedByAuction = assets.map((asset: any) => ({
      auctionId: asset.auctionId,
      video_type: asset.auction?.video_type || 0,
      video_content: asset.auction?.video_content || "",
      subContent: asset.auction?.sub_content || [],
      start_Date: asset.auction?.start_date || "",
      start_Time: asset.auction?.start_time || "",
      timezone: asset.auction?.timezone || "",
      live_duration: asset.auction?.live_duration || 0,
      bidding_duration: {
        value: asset.auction?.bidding_duration?.value || 0,
        unit: asset.auction?.bidding_duration?.unit || "",
      },
      groupId: asset.group?.groupId,
      groups: [
        {
          groupId: asset.group?.groupId || 0,
          priceType: asset.group?.priceType || "",
          priceUnit: asset.group?.priceUnit || "",
          price: asset.group?.price || "",
          wallets:
            asset.group?.wallets.map((wallet: any) => ({
              address: wallet.address,
              percentage: wallet.percentage,
            })) || [],
          asset: [
            {
              id: asset.id,
              title: asset.title,
              exclusive: asset.exclusive ? String(asset.exclusive) : "",
              transferrable: asset.transferrable
                ? String(asset.transferrable)
                : "",
              license: asset.license ? String(asset.license) : "",
              term: asset.term ? String(asset.term) : "",
              copyright: asset.copyright ? String(asset.copyright) : "",
              royalty: asset.royalty ? String(asset.royalty) : "",
            },
          ],
        },
      ],
    }));

    const result: UpcomingData[] = groupedByAuction.reduce(
      (acc: UpcomingData[], current: any) => {
        const auction = acc.find(
          (item) => item.auctionId === current.auctionId
        );

        if (!auction) {
          acc.push({
            auctionId: current.auctionId,
            video_type: current.video_type,
            video_content: current.video_content,
            subContent: current.subContent,
            start_Date: current.start_Date,
            start_Time: current.start_Time,
            timezone: current.timezone,
            live_duration: current.live_duration,
            bidding_duration: current.bidding_duration,
            groups: current.groups,
          });
        } else {
          const group = auction.groups.find(
            (g) => g.groupId === current.groups[0].groupId
          );

          if (!group) {
            auction.groups.push(current.groups[0]);
          } else {
            group.asset.push(current.groups[0].asset[0]);
          }
        }
        return acc;
      },
      []
    );

    res.status(200).json({
      message: "Upcoming data fetched successfully!",
      data: result,
    });
  } catch (error: any) {
    console.error("Error fetching assets:", error.message);
    res.status(500).json({ error: "Failed to fetch assets" });
  }
};

export const getAssetsForAuctionController = async (
  req: Request,
  res: Response
) => {
  try {
    const assets = await prisma.asset.findMany({
      where: {
        auction: {
          is: {},
        },
      },
      include: {
        group: {
          include: {
            wallets: true,
          },
        },
        auction: {
          include: {
            bidding_duration: true,
            user: true,
          },
        },
      },
    });

    if (assets.length === 0) {
      res.status(400).json({ message: "No assets for Auction" });
    }

    const groupedByAuction = assets.map((asset: any) => {
      return {
        auctionId: asset.auctionId,
        live_duration: asset.auction?.live_duration,
        video_type: asset.auction?.video_type,
        video_content: asset.auction?.video_content,
        firstName: asset.auction?.user?.firstName,
        lastName: asset.auction?.user?.lastName,
        start_date: asset.auction?.start_date,
        start_time: asset.auction?.start_time,
        timezone: asset.auction?.timezone,
        bidding_duration: {
          value: asset.auction?.bidding_duration.value || 0,
          unit: asset.auction?.bidding_duration?.unit || "",
        },
        groups: [
          {
            groupId: asset.groupId,
            priceUnit: asset.group?.priceUnit,
            priceType: asset.group?.priceType,
            price: asset.group?.price || "",
            asset: [{ id: asset.id }],
          },
        ],
      };
    });

    const result: Data[] = groupedByAuction.reduce(
      (acc: Data[], current: any) => {
        let auction = acc.find((item) => item.auctionId === current.auctionId);

        if (!auction) {
          acc.push({
            auctionId: current.auctionId,
            video_type: current.video_type || 0,
            video_content: current.video_content,
            firstName: current.firstName,
            lastName: current.lastName,
            start_date: current.start_date,
            start_time: current.start_time,
            timezone: current.timezone,
            live_duration: current.live_duration || 0,
            bidding_duration: current.bidding_duration,
            groups: current.groups || [],
          });
        } else {
          let group = auction.groups.find(
            (g) => g.groupId === current.groups[0].groupId
          );

          if (!group) {
            auction.groups.push(current.groups[0]);
          } else {
            group.asset.push(current.groups[0].asset[0]);
          }
        }
        return acc;
      },
      []
    );

    console.log(JSON.stringify(result, null, 2));
    res.status(200).json({ data: result });
  } catch (error: any) {
    console.error("Error fetching assets:", error.message);
    res.status(500).json({ error: "Failed to fetch assets" });
  }
};

// export const getStartDateOfAuctionController = async (
//   req: Request,
//   res: Response
// ) => {
//   try {
//     const { token } = req.body;

//     if (!token) {
//       res.status(400).json({ error: "Token is required" });
//       return;
//     }

//     const auction = await prisma.auction.findFirst({
//       where: { token },
//       select: {
//         start_date: true,
//         start_time: true,
//         timezone: true,
//       },
//     });

//     if (!auction) {
//       res.status(404).json({ error: "Auction not found" });
//       return;
//     }

//     res.status(200).json({
//       start_date: auction.start_date,
//       start_time: auction.start_time,
//       timezone: auction.timezone,
//     });
//   } catch (error: any) {
//     console.error("Error fetching start date:", error.message);
//     res.status(500).json({ error: "Failed to fetch start date" });
//   }
// };

export const getStartDateForAuctionController = async (req: Request, res: Response) => {
  try {
    const result = await AuctionService.getAllAuctionTimeDetails();

    if (!result.success) {
      res.status(500).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    console.error('Error in getStartDateOfAuctionController:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
    return;
  }
};

export const getNFTsForBidderController = async (req: Request, res: Response) => {
  console.log('getNFTsForBidderController called');
  try {
    const result = await AuctionService.getNFTsForBidderServices();

    if (!result.success) {
      res.status(500).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    console.error('Error in getNFTsForBidderController:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
    return;
  }
};

export const getNFTsForCreatorController = async (req: Request, res: Response) => {
  try {
    const result = await AuctionService.getNFTsForCreatorServices();

    if (!result.success) {
      res.status(500).json(result);
      return;
    }

    res.status(200).json(result);

  } catch (error) {
    console.error('Error in getNFTsForCreatorController:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
    return;
  }
};

export const buyNFTController = async (req: Request, res: Response) => {
  const { saleId, finalMetadataURI } = req.body;
  try {
    const tx = await contract.buyNFT(saleId, finalMetadataURI, {
      value: ethers.parseEther("price"),
    });

    await tx.wait();
    res.status(200).json({ success: true, txHash: tx.hash });
  } catch (error: any) {
    console.log("Error buying NFT:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getAuctionDetailsController = async (
  req: Request,
  res: Response
) => {
  try {
    const auctionId = parseInt(req.params.auctionId, 10);

    console.log("AuctionId:", auctionId);
    if (isNaN(auctionId)) {
      res.status(400).json({ message: "Invalid Auction Id" });
    }

    const auction = await contract.auctions(auctionId);
    if (!auction.isActive) {
      res.status(404).json({ message: "Auction is not active" });
    }

    res.json({
      auctionId,
      minBid: ethers.formatEther(auction.minBid),
      highestBid: ethers.formatEther(auction.highestBid),
      highestBidder: auction.highestBidder,
      endTime: auction.endTime,
      isActive: auction.isActive,
    });
  } catch (error: any) {
    console.error("Error fetching auction details:", error);
    res.status(500).json({ error: error.message });
  }
};

// export const placeBidController = async (req: Request, res: Response) => {
//   try {
//     const { auctionId, bidAmount, bidderWallet } = req.body;

//     if (isNaN(auctionId)) {
//       res.status(400).json({ message: "Invalid Auction Id" });
//     }

//     const auction = await contract.auctions(auctionId);
//     if (!auction.isActive) {
//       res.status(404).json({ message: "Auction is not active" });
//     }

//     const tx = await contract.placeBid(auctionId, {
//       value: ethers.formatEther(bidAmount),
//       from: bidderWallet,
//     });

//     await tx.wait();

//     res.json({ success: true, txHash: tx.hash });
//   } catch (error: any) {
//     res.status(500).json({ error: error.message });
//   }
// };

// export const endAuctionController = async (req: Request, res: Response) => {
//   try {
//     const { auctionId, finalMetadataURI } = req.body;

//     // First call the smart contract
//     const tx = await contract.endAuction(auctionId, finalMetadataURI);
//     await tx.wait();

//     // Then update our database
//     const auctionService = new AuctionService();
//     const result = await auctionService.endAuction({ auctionId, finalMetadataURI });

//     if (!result.success) {
//       return res.status(400).json(result);
//     }

//     res.json({ 
//       ...result,
//       txHash: tx.hash 
//     });
//   } catch (error: any) {
//     const status = error.message.includes('not found') ? 404 : 500;
//     res.status(status).json({ 
//       success: false, 
//       error: error.message 
//     });
//   }
// };

// export const highestBidController = async (req: Request, res: Response) => {
//   try {
//     const auctionId = parseInt(req.params.auctionId, 10);
//     const auction = await contract.auctions(auctionId);

//     res.json({ highestBid: ethers.formatEther(auction.highestBid) });
//   } catch (error: any) {
//     res.status(500).json({ error: error.message });
//   }
// };

// export const withdrawRefundsController = async (
//   req: Request,
//   res: Response
// ) => {
//   try {
//     const tx = await contract.withdrawRefunds();
//     await tx.wait();

//     res.json({ success: true, txHash: tx.hash });
//   } catch (error: any) {
//     res.status(500).json({ error: error.message });
//   }
// };

export const uploadAuctionMediaController = async (req, res) => {
  try {
    const { auctionId, fileType } = req.body;
    console.log({ auctionId });
    const mediaUrl = `/uploads/${req.file?.filename}`;
    const mediaType = fileType.startsWith("video") ? "video" : "image";

    const aucId = parseInt(auctionId);

    await prisma.auction.update({
      where: { id: aucId },
      data: { mediaUrl, mediaType },
    });
    res.json({ success: true, mediaUrl: mediaUrl, mediaType: mediaUrl });
  } catch (error) {
    console.error("Upload Error:", error);
    res.status(500).json({ success: false, error: "Upload failed" });
  }
};

export const getAuctionDataController = async (req, res) => {
  try {
    const aucId = parseInt(req.params.auctionId);
    const auction = await prisma.auction.findUnique({
      where: { id: aucId },
    });

    if (!auction) {
      return res
        .status(404)
        .json({ success: false, error: "Auction not found" });
    }

    const { mediaUrl, mediaType, isLive } = auction;

    res.json({ mediaUrl, mediaType, isLive });
  } catch (error) {
    res.status(500).json({ success: false, error: "Failed to fetch auction" });
  }
};

export const checkAuctionExistsController = async (req, res) => {
  try {
    const active_auction = await prisma.nFTAuction.findMany({
      where: {
        isActive: true,
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true
          }
        },
      },
    })

    if (!active_auction) {
      res.status(404).json({
        success: false,
        message: "No live auction currently available"
      });
      return;
    }

    const auction = await prisma.nFTAuction.findUnique({
      where: {
        id: active_auction[0].id
      },
      select: {
        endTime: true
      }
    })

    const creatorName = [
      active_auction[0].user?.firstName,
      active_auction[0].user?.lastName
    ].filter(Boolean).join(' ') || "Unknown Creator";

    res.status(200).json({
      success: true,
      data: {
        active_auction,
        creator_name: creatorName,
        auction_endTime: auction?.endTime
      }
    })

  } catch (error: any) {
    console.error("Error in checkAuctionExistsController:", error)
    res.status(500).json({ success: false, error: error.message });
  }
}

export const checkCreatorAuctionStatusController = async (req, res) => {
  try {
    const active_auction = await prisma.nFTAuction.findMany({
      where: {
        isActive: true,
      },
      select: {
        endTime: true
      }
    })

    if (!active_auction) {
      res.status(404).json({
        success: false,
        message: "No live auction currently available"
      });
      return;
    }

    res.status(200).json({
      success: true,
      active_auction
    })

  } catch (error: any) {
    console.error("Error in checkCreatorAuctionStatusController:", error)
    res.status(500).json({ success: false, error: error.message });
  }
}

export const getAllAuctionNFTsController = async (req: Request, res: Response) => {
  try {
    const auctions = await prisma.nFTAuction.findMany({
      orderBy: { id: 'desc' }
    });

    // const auctionDetails = await prisma.auction.findMany({
    //   where: {
    //     id: {
    //       in: auctions.map(auction => auction.tokenId)
    //     }
    //   }, 
    //   select: {
    //     id: true,
    //     mediaUrl: true,
    //     mediaType: true,
    //     isLive: true
    //   }
    // })

    const formattedAuctions = auctions.map((auction) => ({
      ...auction,
      highestBid: auction.highestBid || auction.minBid,
      highestBidder: auction.highestBidder || null
    }));

    res.status(200).json({
      success: true,
      data: formattedAuctions,
      message: "Successfully retrieved all auction NFTs"
    });
  } catch (error) {
    console.error("Error fetching auction NFTs:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch auction NFTs",
      error: error instanceof Error ? error.message : "Unknown error occurred"
    });
  }
};

export const getAuctionNFTByIdController = async (req: Request, res: Response) => {
  try {
    const aucId = req.params.auctionId;

    if (!aucId) {
      res.status(400).json({ success: false, error: "Invalid auction ID" });
      return;
    }

    const auction_data = await prisma.nFTAuction.findUnique({
      where: {
        tokenId: aucId
      },
      select: {
        id: true,
        metadataURI: true
      }
    })

    const nft_data = await prisma.nFT.findUnique({
      where: {
        nFTAuctionId: auction_data?.id
      },
      select: {
        id: true,
        title: true,
        description: true
      }
    })

    const nft_assets = await prisma.nFTAsset.findMany({
      where: {
        nftId: nft_data?.id
      },
      select: {
        id: true,
        type: true,
        title: true,
        url: true,
        exclusivity: true,
        transferType: true,
        duration: true,
        geography: true,
        transferrability: true,
        license: true,
        royaltyId: true,
        copyright: true,
        createdAt: true,
      }
    })

    const nft_assets_with_royalties = await Promise.all(
      nft_assets.map(async (asset) => {
        const royalty = await prisma.nFTRoyalty.findUnique({
          where: {
            id: asset.royaltyId
          },
          select: {
            id: true,
            creator: true,
            inception: true,
          }
        })

        return { ...asset, royalty };
      })
    )

    const nft_additional_metadata = await prisma.additionalMetadata.findUnique({
      where: {
        nftId: nft_data?.id
      },
      select: {
        id: true,
        wallets: true
      }
    })

    const nft_wallets = await prisma.nFTWallet.findMany({
      where: {
        additionalMetadataId: nft_additional_metadata?.id
      },
      select: {
        id: true,
        address: true,
        percentage: true
      }
    })

    const nft_info = {
      id: nft_data?.id,
      title: nft_data?.title,
      description: nft_data?.description,
      assets: nft_assets_with_royalties,
      additionalMetadata: nft_additional_metadata,
      wallets: nft_wallets
    }

    console.log("NFT Info:", nft_info);

    if (!nft_info) {
      res
        .status(404)
        .json({ success: false, error: "Auction NFT not found" });
      return;
    }

    res.status(200).json({
      success: true,
      data: nft_info,
      message: "Successfully retrieved auction"
    });

  } catch (error) {
    console.error("Error fetching auction:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch auction",
      error: error instanceof Error ? error.message : "Unknown error occurred"
    });
  }
};

export const getAuctionBidderStatusController = async (req: Request, res: Response) => {
  try {
    const aucId = req.params.auctionId;

    if (!aucId) {
      res.status(400).json({ success: false, error: "Invalid auction ID" });
      return;
    }

    console.log("Fetching bidder status for Token ID:", aucId);

    const bidder_status = await prisma.nFTAuction.findUnique({
      where: {
        tokenId: aucId
      },
      select: {
        id: true,
        highestBidder: true
      }
    })

    console.log("Bidder Status:", bidder_status)

    if (!bidder_status) {
      res
        .status(404)
        .json({ success: false, error: "Auction NFT not found" });
      return;
    }

    res.status(200).json({
      success: true,
      data: bidder_status,
      message: "Successfully retrieved auction"
    });

  } catch (error) {
    console.error("Error fetching auction:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch auction",
      error: error instanceof Error ? error.message : "Unknown error occurred"
    });
  }
};

export const saveNFTForAuctionController = async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      res.status(400).json({
        success: false,
        message: "Request body is empty. Make sure Content-Type is set to application/json.",
      });
    }

    const nftData = req.body;
    if (!nftData) {
      res.status(400).json({
        success: false,
        message: "NFT data is required"
      });
    }

    if (!nftData || !nftData.title || !nftData.description) {
      res.status(400).json({
        success: false,
        message: "Title and description are required"
      });
    }

    console.log("Saving NFT for auction:", nftData)
    try {
      const nftAssetsList = [];
      const additionalMetadataList = [];
      const nftList = [];

      const latestNFT = await prisma.nFT.findFirst({
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
      });

      if (!latestNFT) {
        console.error("No NFTs found in the database.");
        return res.status(404).json({
          success: false,
          message: "No NFTs found.",
        });
      }

      const nft = await prisma.nFT.update({
        where: {
          id: latestNFT.id,
        },
        data: {
          title: nftData.title,
          description: nftData.description,
          associatedArtwork: nftData.associated_artwork || null,
        },
        include: {
          nftAuction: true,
        },
      })

      await prisma.nFTAuction.update({
        where: {
          id: nft.nFTAuctionId,
        },
        data: {
          userId: nftData.userId,
        },
      })
      // Creating royalties and nft assets
      for (const asset of nftData.assets) {
        const royalty = await prisma.nFTRoyalty.create({
          data: {
            creator: asset.royalties?.creator || "0%",
            inception: asset.royalties?.inception || "0%",
          },
        });

        const nftAsset = await prisma.nFTAsset.create({
          data: {
            type: asset.type || "",
            title: asset.title || "",
            url: asset.url || "",
            exclusivity: asset.exclusivity || "",
            transferType: asset.transferType || "",
            duration: asset.duration || "",
            geography: asset.geography || "",
            transferrability: asset.transferrability || "",
            license: asset.license || "",
            copyright: asset.copyright || "",
            royaltyId: royalty.id,
            nftId: nft.id,
          },
          include: {
            nFTRoyalty: true,
            nft: true,
          },
        });

        nftAssetsList.push(nftAsset);
      }

      // Creating additional metadata and wallets
      const additionalMetadata = await prisma.additionalMetadata.create({
        data: {
          videoType: nftData.additional_metadata.video_type,
          contentType: nftData.additional_metadata.content_type,
          subContent: nftData.additional_metadata.sub_content || [],
          nftId: nft.id,
        },
        include: {
          nft: true,
        },
      });

      for (const nft_wallet of nftData.additional_metadata.wallets) {
        const nftWallet = await prisma.nFTWallet.create({
          data: {
            address: nft_wallet.address || "",
            percentage: nft_wallet.percentage.toString() || "",
            additionalMetadataId: additionalMetadata.id,
          },
          include: {
            additionalMetadata: true,
          },
        });

        additionalMetadataList.push(additionalMetadata);
      }

      nftList.push(nft);
      console.log("------- NFTs Created -------", nftList);
      res.status(201).json({
        success: true,
        data: nftList,
      });
    } catch (dbError) {
      console.error("Database Error:", dbError);
      res.status(500).json({
        success: false,
        message: "Failed to create NFT",
        error: dbError.message
      });
    }
  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
};

export const updateEndAuctionStatusController = async (req, res) => {
  try {
    const { tokenId } = req.body;
    console.log("======== Updating end auction status for auctionId:", tokenId);

    const updatedAuction = await AuctionService.updateEndAuctionStatus(tokenId);
    res.status(200).json({
      success: true,
      data: updatedAuction
    })
  } catch (error) {
    console.error("Error updating end auction status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update end auction status",
      error: error.message
    });
  }
}

export const saveLiveVideoIpfsUrlController = async (req, res) => {
  try {
    const { nftTokenId, ipfsUrl } = req.body;

    console.log("======== Saving live video IPFS URL for nftTokenId:", nftTokenId, "with IPFS URL:", ipfsUrl);

    const videoIpfsUrl = await AuctionService.saveLiveVideoIpfsUrl(nftTokenId, ipfsUrl);
    res.status(200).json({
      success: true,
      data: videoIpfsUrl
    })

  } catch (error) {
    console.error("Error saving live video IPFS URL:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save live video IPFS URL",
      error: error.message
    });
  }
}

export const getAuctionResultsController = async (req: Request, res: Response) => {
  try {
    const auctionResults = await prisma.nFTAuction.findMany();
    console.log("Auction Results:", auctionResults);
    res.status(200).json({ success: true, data: auctionResults });
  } catch (error) {
    console.error("Error fetching auction results:", error);
    res.status(500).json({ success: false, message: "Failed to fetch auction results" });
  }
}

export const getAuctionWinnerController = async (req: Request, res: Response) => {
  try {
    const { onwerWalletAddress, auctionId } = req.body;
    console.log("======== Getting auction winner for onwerWalletAddress:", onwerWalletAddress, "and auctionId:", auctionId);

    const auctionResults = await prisma.nFTAuction.findUnique({
      where: { tokenId: auctionId },
      select: {
        id: true,
        tokenId: true,
        endedAt: true,
        highestBid: true,
        highestBidder: true,
        metadataURI: true,
        bids: {
          orderBy: { amount: "desc" },
          take: 1,
          select: { bidder: true, amount: true },
        },
      },
    });
    console.log("Auction Results:", auctionResults);
    if (auctionResults.highestBidder === onwerWalletAddress) {
      res.status(200).json({ success: true, data: auctionResults });
    } else {
      res.status(200).json({ success: false, message: "You are not the winner" });
    }
  } catch (error) {
    console.error("Error fetching auction results:", error);
    res.status(500).json({ success: false, message: "Failed to fetch auction results" });
  }
}

