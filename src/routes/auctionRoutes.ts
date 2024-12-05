import { AuctionService } from "../services/auctionService";
import { Router } from "express";

const router = Router();

router.post("/list-items", async (req, res): Promise<void> => {
  const { age, location, profession, talent, auctionItem } = req.body;

  if (!age || !location || !profession || !talent || !auctionItem) {
    res.status(400).json({ error: "All fields are required." });
  }

  console.log(typeof age);

  try {
    const userListItem = AuctionService.RegisterUserListItems(
      age.toString(),
      location,
      profession,
      talent,
      auctionItem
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
