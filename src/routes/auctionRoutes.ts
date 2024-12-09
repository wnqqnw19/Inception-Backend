import { AuctionService } from "../services/auctionService";
import { Router } from "express";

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

export default router;