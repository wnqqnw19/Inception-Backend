import { Router } from "express";
import {
  buyNFTController,
  createAuctionController,
  endAuctionController,
  getAssetsForAuctionController,
  getAssetsForSummaryController,
  getAuctionDetailsController,
  getDataForUpcomingController,
  getStartDateOfAuctionController,
  highestBidController,
  placeBidController,
  saveOptionalListItemsController,
  withdrawRefundsController,
} from "../controllers/auctionController";

const router = Router();

router.post("/saveAssets", createAuctionController);
router.post("/saveOptionalListItem", saveOptionalListItemsController);
router.post("/getAssetsForSummary", getAssetsForSummaryController);
router.post("/getDataForUpcoming", getDataForUpcomingController);
router.get("/getAssetForAuction", getAssetsForAuctionController);
router.post("/getStartDateOfAuction", getStartDateOfAuctionController);

router.get("/:auctionId", getAuctionDetailsController)
router.post("/placeBid", placeBidController);
router.post("/endAuction", endAuctionController);
router.get("/highestBid/:auctionId", highestBidController);
router.post("/withdrawRefunds", withdrawRefundsController);

router.post("/buyNFT", buyNFTController);

export default router;
