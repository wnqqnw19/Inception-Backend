import { AuctionService } from "../services/auctionService";
import { Router } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

router.post("/list-items", async (req, res): Promise<void> => {
  const { age, location, profession, talent, auctionItem } = req.body;

  try {
    // Convert empty strings to null for optional fields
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
});

router.post("/create", async (req, res): Promise<void> => {
  try {
    console.log("--- In Auction Router ---");
    console.log("Received Data: ", JSON.stringify(req.body, null, 2));

    const auctionData = req.body;

    const { startDate, startTime, timeZone, liveDuration, biddingDuration } =
      auctionData[0]; // Assuming auction data is consistent across all assets

    const biddingDurationRecord = await prisma?.biddingDuration.create({
      data: {
        value: biddingDuration.value,
        unit: biddingDuration.unit,
      },
    });

    const auctionRecord = await prisma.auction.create({
      data: {
        start_date: startDate,
        start_time: startTime,
        timezone: timeZone,
        live_duration: liveDuration,
        biddingDurationId: biddingDurationRecord.id,
      },
    });

    for (const item of auctionData) {
      const {
        title,
        exclusive,
        transferrable,
        license,
        term,
        copyright,
        royalty,
        groupId,
        price,
        wallets,
      } = item;

      const groupRecord = await prisma.group.upsert({
        where: { id: groupId },
        update: {
          price: price || "0",
        },
        create: {
          id: groupId,
          price: price || "0",
        },
      });

      if (!wallets || !Array.isArray(wallets)) {
        throw new Error("Invalid input: wallets must be a non-empty array");
      }

      for (const wallet of wallets) {
        await prisma.wallet.create({
          data: {
            address: wallet.address,
            percentage: wallet.percentage.toString(),
            groupId: groupRecord.id,
          },
        });
      }

      await prisma.asset.create({
        data: {
          title,
          exclusive: JSON.stringify(exclusive) || "",
          transferrable: JSON.stringify(transferrable) || "",
          license: JSON.stringify(license) || "",
          term: JSON.stringify(term) || "",
          copyright: JSON.stringify(copyright) || "",
          royalty: JSON.stringify(royalty) || "",
          groupId: groupRecord.id,
          auctionId: auctionRecord.id,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: "Auction and related data stored successfully",
    });
  } catch (error: any) {
    console.error("Error in /create route:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

export default router;
