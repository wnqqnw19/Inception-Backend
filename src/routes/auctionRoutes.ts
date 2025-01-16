import { AuctionService } from "../services/auctionService";
import { Router } from "express";
import { prisma } from "../lib/prisma";

const router = Router();

type newGroup = {
  groupId: number;
  price: string;
  asset: { id: number }[];
};

type Data = {
  auctionId: number;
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

    console.log(JSON.stringify(req.body, null, 2));

    const biddingDurationRecord = await prisma.biddingDuration.create({
      data: {
        value: biddingDuration.value,
        unit: biddingDuration.unit,
      },
    });

    const auction = await prisma.auction.create({
      data: {
        token: token || "",
        userWalletAddress: walletAddress,
        video_type: videoType,
        video_content: videoContent,
        sub_content: subContent,
        start_date: startDate,
        start_time: startTime,
        timezone: timeZone,
        live_duration: liveDuration,
        bidding_duration: {
          connect: { id: biddingDurationRecord.id },
        },
      },
    });

    for (const group of groups) {
      console.log(group.groupId);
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
});

router.post("/getAssetsForSummary", async (req, res): Promise<void> => {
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
});

// router.post("/getUpcomingData", async (req, res): Promise<void> => {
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

//     if (assets.length === 0) {
//       res.status(404).json({ message: "No assets found for the given token" });
//     }

//     const groupedByAuction = assets.map((asset) => ({
//       auctionId: asset.auctionId,
//       video_type: asset.auction?.video_type || 0,
//       video_content: asset.auction?.video_content || "",
//       subContent: asset.auction?.sub_content || [],
//       start_Date: asset.auction?.start_date || "",
//       start_Time: asset.auction?.start_time || "",
//       timezone: asset.auction?.timezone || "",
//       live_duration: asset.auction?.live_duration || 0,
//       bidding_duration: {
//         value: asset.auction?.bidding_duration?.value || 0,
//         unit: asset.auction?.bidding_duration?.unit || "",
//       },
//       groupId: asset.group?.groupId,
//       groups: [
//         {
//           priceType: asset.group?.priceType || "",
//           price: asset.group?.price || "",
//           priceUnit: asset.group?.priceUnit || "USD",
//           wallets:
//             asset.group?.wallets.map((wallet) => ({
//               address: wallet.address,
//               percentage: wallet.percentage,
//             })) || [],
//           asset: [
//             {
//               id: asset.id,
//               title: asset.title,
//               exclusive: asset.exclusive ? String(asset.exclusive) : "", // Convert JsonValue to string
//               transferrable: asset.transferrable
//                 ? String(asset.transferrable)
//                 : "",
//               license: asset.license ? String(asset.license) : "",
//               term: asset.term ? String(asset.term) : "",
//               copyright: asset.copyright ? String(asset.copyright) : "",
//               royalty: asset.royalty ? String(asset.royalty) : "",
//             },
//           ],
//         },
//       ],
//     }));

//     const result: UpcomingData[] = groupedByAuction.reduce(
//       (acc: UpcomingData[], current) => {
//         const auction = acc.find(
//           (item) => item.auctionId === current.auctionId
//         );

//         if (!auction) {
//           acc.push({
//             auctionId: current.auctionId,
//             video_type: current.video_type,
//             video_content: current.video_content,
//             subContent: current.subContent,
//             start_Date: current.start_Date,
//             start_Time: current.start_Time,
//             timezone: current.timezone,
//             live_duration: current.live_duration,
//             bidding_duration: current.bidding_duration,
//             groups: current.groups,
//           });
//         } else {
//           const group = auction.groups.find(
//             (g) => g.groupId === current.groups[0].groupId
//           );

//           if (!group) {
//             auction.groups.push(current.groups[0]);
//           } else {
//             group.asset.push(current.groups[0].asset[0]);
//           }
//         }
//         return acc;
//       },
//       []
//     );

//     res.status(200).json({
//       message: "Upcoming data fetched successfully!",
//       data: result,
//     });
//   } catch (error: any) {
//     console.error("Error fetching assets:", error.message);
//     res.status(500).json({ error: "Failed to fetch assets" });
//   }
// });

router.post("/getUpcomingData", async (req, res): Promise<void> => {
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
});

router.post("/getAssetForAuction", async (req, res): Promise<void> => {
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
      res.status(400).json({ message: "No assets for Auction" });
    }

    const groupedByAuction = assets.map((asset: any) => {
      return {
        auctionId: asset.auctionId,
        live_duration: asset.auction?.live_duration,
        bidding_duration: {
          value: asset.auction?.bidding_duration.value || 0,
          unit: asset.auction?.bidding_duration?.unit || "",
        },
        groups: [
          {
            groupId: asset.groupId,
            price: asset.group?.price || "",
            asset: [{ id: asset.id }],
          },
        ],
      };
    });

    //  Group by auctionId and groupId
    const result: Data[] = groupedByAuction.reduce((acc: Data[], current: any) => {
      // Find if auctionId already exists in the accumulator
      let auction = acc.find((item) => item.auctionId === current.auctionId);

      if (!auction) {
        acc.push({
          auctionId: current.auctionId,
          live_duration: current.live_duration || 0,
          bidding_duration: current.bidding_duration,
          groups: current.groups || [],
        });
      } else {
        // Find if groupId already exists within the auction
        let group = auction.groups.find(
          (g) => g.groupId === current.groups[0].groupId
        );

        if (!group) {
          auction.groups.push(current.groups[0]);
        } else {
          // Add asset to the existing group
          group.asset.push(current.groups[0].asset[0]);
        }
      }
      return acc;
    }, []);

    res.status(200).json({ data: result });
  } catch (error: any) {
    console.error("Error fetching assets:", error.message);
    res.status(500).json({ error: "Failed to fetch assets" });
  }
});

router.post("/getStartDateOfAuction", async (req, res): Promise<void> => {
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
});

export default router;
