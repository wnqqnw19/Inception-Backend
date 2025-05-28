import { Router } from "express";
import {
  buyNFTController,
  createAuctionController,
  // endAuctionController,
  getAssetsForAuctionController,
  // getAuctionDetailsController,
  getDataForUpcomingController,
  // getStartDateOfAuctionController,
  // highestBidController,
  // placeBidController,
  saveOptionalListItemsController,
  // withdrawRefundsController,
  uploadAuctionMediaController,
  getAuctionDataController,
  getAllAuctionNFTsController,
  getAuctionNFTByIdController,
  getStartDateForAuctionController,
  saveNFTForAuctionController,
  getNFTsForBidderController,
  getNFTsForCreatorController,
  getAuctionResultsController,
  getAuctionWinnerController,
  saveLiveVideoIpfsUrlController,
  getAuctionBidderStatusController,
  updateEndAuctionStatusController,
  checkAuctionExistsController,
  checkCreatorAuctionStatusController,
  getAssetsForSummaryController,
} from "../controllers/auctionController";
import path from "path";
import fs from 'fs'
const multer = require("multer");

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const storeFolder = "uploads";
    if (!fs.existsSync(storeFolder)) {
      fs.mkdirSync(storeFolder);
    }

    cb(null, storeFolder);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

export const upload = multer({ storage });

router.post("/saveAssets", createAuctionController);
router.post("/saveOptionalListItem", saveOptionalListItemsController);
router.post("/getAssetsForSummary", getAssetsForSummaryController);
router.post("/getDataForUpcoming", getDataForUpcomingController);
router.get("/getAssetForAuction", getAssetsForAuctionController);
router.get("/getAuctionStartInfo", getStartDateForAuctionController)
// router.post("/getStartDateOfAuction", getStartDateOfAuctionController);

router.post(
  "/uploadMedia",
  upload.single("file"),
  uploadAuctionMediaController
);

// router.get("/:auctionId", getAuctionDetailsController);
// router.get("/:auctionId", getAuctionDataController);
router.get("/getNFTsForBidder", getNFTsForBidderController);
router.get("/getNFTsForCreator", getNFTsForCreatorController);

router.get("/checkAuctionExists", checkAuctionExistsController)
router.get("/checkCreatorAuctionStatus", checkCreatorAuctionStatusController)

router.get("/getAllAuctionNFTs", getAllAuctionNFTsController);
router.get("/NftTokenId/:auctionId", getAuctionNFTByIdController);
router.get("/getAuctionBidderStatus/:auctionId", getAuctionBidderStatusController);

router.post("/updateEndAuctionStatus", updateEndAuctionStatusController);
// router.post("/saveAuctionSummary", saveAuctionSummaryController);
router.post("/saveNFTForAuction", saveNFTForAuctionController);
router.post("/saveLiveVideoIpfsUrl", saveLiveVideoIpfsUrlController);

router.get("/getAuctionResults", getAuctionResultsController)
router.post("/getAuctionWinner/", getAuctionWinnerController)

// router.post("/placeBid", placeBidController);
// router.post("/endAuction", endAuctionController);
// router.get("/highestBid/:auctionId", highestBidController);
// router.post("/withdrawRefunds", withdrawRefundsController);

router.post("/buyNFT", buyNFTController);

export default router;
