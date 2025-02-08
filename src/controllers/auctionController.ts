import { AuctionService } from "../services/auctionService";
import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { ethers } from "ethers";

import fs from "fs";
import path from "path";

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
    console.log("------ process in creating auction ------------");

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
    });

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
            percentage: wallet.percentage,
            groupId: groupRecord.id,
          },
        });
      }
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

export const getAssetsForSummaryController = async (
  req: Request,
  res: Response
) => {
  try {
    const { token } = req.body;

    if (!token) {
      res.status(400).json({ error: "Token is required" });
    }

    const assets = await prisma.asset.findMany({
      where: {
        auction: {
          token,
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
          },
        },
      },
    });

    if (assets.length === 0) {
      res.status(404).json({ message: "No assets found for the given token" });
    }

    // Process and structure the data for the frontend
    const formattedAssets = assets.map((asset: any) => ({
      id: asset.id,
      title: asset.title,
      exclusive: asset.exclusive,
      transferrable: asset.transferrable,
      license: asset.license,
      term: asset.term,
      copyright: asset.copyright,
      royalty: asset.royalty,
      // groupId: asset.groupId,
      groupId: asset.group?.groupId,
      group: {
        // groupId: asset.group?.groupId,
        priceType: asset.group?.priceType,
        priceUnit: asset.group?.priceUnit,
        price: asset.group?.price,
        wallets: asset.group?.wallets.map((wallet: any) => ({
          address: wallet.address,
          percentage: wallet.percentage,
        })),
      },
      auction: asset.auction
        ? {
            token: asset.auction.token,
            video_type: asset.auction.video_type,
            video_content: asset.auction.video_content,
            sub_content: asset.auction.sub_content,
            start_date: asset.auction.start_date,
            start_time: asset.auction.start_time,
            timezone: asset.auction.timezone,
            live_duration: asset.auction.live_duration,
            bidding_duration: {
              value: asset.auction.bidding_duration?.value,
              unit: asset.auction.bidding_duration?.unit,
            },
          }
        : null,
    }));

    res.status(200).json({
      message: "Assets fetched successfully!",
      data: formattedAssets,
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
    const { token } = req.body;

    if (!token) {
      res.status(400).json({ error: "Token is required" });
    }

    const assets = await prisma.asset.findMany({
      where: {
        auction: {
          token,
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

export const getStartDateOfAuctionController = async (
  req: Request,
  res: Response
) => {
  try {
    const { token } = req.body;

    if (!token) {
      res.status(400).json({ error: "Token is required" });
      return;
    }

    const auction = await prisma.auction.findFirst({
      where: { token },
      select: {
        start_date: true,
        start_time: true,
        timezone: true,
      },
    });

    if (!auction) {
      res.status(404).json({ error: "Auction not found" });
      return;
    }

    res.status(200).json({
      start_date: auction.start_date,
      start_time: auction.start_time,
      timezone: auction.timezone,
    });
  } catch (error: any) {
    console.error("Error fetching start date:", error.message);
    res.status(500).json({ error: "Failed to fetch start date" });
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

export const placeBidController = async (req: Request, res: Response) => {
  try {
    const { auctionId, bidAmount, bidderWallet } = req.body;

    if (isNaN(auctionId)) {
      res.status(400).json({ message: "Invalid Auction Id" });
    }

    const auction = await contract.auctions(auctionId);
    if (!auction.isActive) {
      res.status(404).json({ message: "Auction is not active" });
    }

    const tx = await contract.placeBid(auctionId, {
      value: ethers.formatEther(bidAmount),
      from: bidderWallet,
    });

    await tx.wait();

    res.json({ success: true, txHash: tx.hash });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const endAuctionController = async (req: Request, res: Response) => {
  try {
    const { auctionId, finalMetadataURI } = req.body;
    const tx = await contract.endAuction(auctionId, finalMetadataURI);
    await tx.wait();

    res.json({ success: true, txHash: tx.hash });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const highestBidController = async (req: Request, res: Response) => {
  try {
    const auctionId = parseInt(req.params.auctionId, 10);
    const auction = await contract.auctions(auctionId);

    res.json({ highestBid: ethers.formatEther(auction.highestBid) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const withdrawRefundsController = async (
  req: Request,
  res: Response
) => {
  try {
    const tx = await contract.withdrawRefunds();
    await tx.wait();

    res.json({ success: true, txHash: tx.hash });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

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
