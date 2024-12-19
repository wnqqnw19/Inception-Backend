import { AuctionService } from "../services/auctionService";
import { Router } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

router.post("/list-items", async (req, res): Promise<void> => {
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
});

router.post("/create", async (req, res): Promise<void> => {
  try {
    const {
      token,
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

    const biddingDurationRecord = await prisma.biddingDuration.create({
      data: {
        value: biddingDuration.value,
        unit: biddingDuration.unit,
      },
    });

    const auction = await prisma.auction.create({
      data: {
        token: token,
        video_type: videoType,
        video_content: videoContent,
        sub_content: subContent,
        start_date: startDate,
        start_time: startTime,
        timezone: timeZone,
        live_duration: liveDuration,
        biddingDurationId: biddingDurationRecord.id,
      },
    });

    for (const group of groups) {
      console.log("Group Price Type:", group.priceType);
      const groupRecord = await prisma.group.create({
        data: {
          priceType: group.priceType || "",
          price: "0",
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
            groupId: group.groupId,
            auctionId: auction.id,
          },
        });
      }

      for (const wallet of group.wallets) {
        await prisma.wallet.create({
          data: {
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
});

router.post("/getAssets", async (req, res): Promise<void> => {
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
    const formattedAssets = assets.map((asset) => ({
      id: asset.id,
      title: asset.title,
      exclusive: asset.exclusive,
      transferrable: asset.transferrable,
      license: asset.license,
      term: asset.term,
      copyright: asset.copyright,
      royalty: asset.royalty,
      groupId: asset.groupId,
      group: {
        priceType: asset.group?.priceType,
        price: asset.group?.price,
        wallets: asset.group?.wallets.map((wallet) => ({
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
});
export default router;
