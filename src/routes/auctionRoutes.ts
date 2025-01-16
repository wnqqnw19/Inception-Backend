import { Router } from "express";
import {
  createAuctionController,
  getAssetsForAuctionController,
  getAssetsForSummaryController,
  getDataForUpcomingController,
  getStartDateOfAuctionController,
  saveOptionalListItemsController,
} from "../controllers/auctionController";

const router = Router();

router.post("/create", createAuctionController);
router.post("/saveOptionalListItem", saveOptionalListItemsController);
router.post("/getAssetsForSummary", getAssetsForSummaryController);
router.post("/getDataForUpcoming", getDataForUpcomingController);
router.post("/getAssetForAuction", getAssetsForAuctionController);
router.post("/getStartDateOfAuction", getStartDateOfAuctionController);

export default router;
