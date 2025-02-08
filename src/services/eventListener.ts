import { ethers } from "ethers";
import { AuctionService } from "./auctionService";
const contractABI = require("../utils/contractABI.json");

const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);
const privateKey = process.env.PRIVATE_KEY || "";
const wallet = new ethers.Wallet(privateKey, provider);

const contractAddress = process.env.CONTRACT_ADDRESS || "";
const contract = new ethers.Contract(contractAddress, contractABI, wallet);

// Keep track of the interval ID so we can stop it if needed
let eventCheckInterval: NodeJS.Timeout | null = null;

// Function to check for events
async function checkEvents(fromBlock: number) {
  try {
    // Get current block
    const currentBlock = await provider.getBlockNumber();
    if (!fromBlock)
      fromBlock = currentBlock;
    const toBlock = currentBlock;

    console.log(`Checking events at block ${currentBlock}`);

    // Check for AuctionCreated events
    const auctionFilter = contract.filters.AuctionCreated();
    console.log("auctionFilter:", auctionFilter);
    const auctionEvents = await contract.queryFilter(auctionFilter, fromBlock, toBlock);
    for (const event of auctionEvents) {
      if (!('args' in event)) continue; // Skip if event doesn't have args
      const { auctionId, minBid, endTime, metadataURI } = event.args;

      console.log("auction created Id:", auctionId);

      try {
        await AuctionService.createAuction({
          auctionId: Number(auctionId),
          minBid: minBid.toString(),
          endTime: endTime.toString(),
          metadataURI,
          isActive: true,
        });
      } catch(dbError) {
        console.error(`Database error while saving auction ${auctionId}:`, dbError);
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }


    }

    // Check for HighestBidIncrement events
    const bidFilter = contract.filters.HighestBidIncrement();
    const bidEvents = await contract.queryFilter(bidFilter, fromBlock, toBlock);
    for (const event of bidEvents) {
      if (!('args' in event)) continue; // Skip if event doesn't have args
      const { auctionId, bidder, amount } = event.args;
      console.log("highest bid amount:", amount);

      await AuctionService.updateAuction({
        auctionId: Number(auctionId),
        highestBid: Number(amount),
        highestBidder: bidder,
      });
    }

    // Check for AuctionEnded events
    const endFilter = contract.filters.AuctionEnded();
    const endEvents = await contract.queryFilter(endFilter, fromBlock, toBlock);
    for (const event of endEvents) {
      if (!('args' in event)) continue; // Skip if event doesn't have args
      const { auctionId, winner, amount, finalMetadataURI } = event.args;
      await AuctionService.endAuction({
        auctionId: Number(auctionId),
        winner,
        finalMetadataURI,
        isActive: false,
      });
    }

   return toBlock;

  } catch (error) {
    console.error('Error checking events:', error);
  }
}

// Start checking events at regular intervals
export function startEventChecking(intervalMs: number = 30000) { // Default 30 seconds
  if (eventCheckInterval) {
    console.log('Event checking is already running');
    return;
  }

  console.log(`Starting event checking every ${intervalMs}ms`);
  
  let fromBlock;

  // Check immediately on start
  checkEvents(fromBlock).then((toBlock) => {
    fromBlock = toBlock + 1;
  });
  
  // Then set up the interval
  eventCheckInterval = setInterval(async () => {
    fromBlock = await checkEvents(fromBlock);
  }, intervalMs);
}

// Stop checking events
export function stopEventChecking() {
  if (eventCheckInterval) {
    clearInterval(eventCheckInterval);
    eventCheckInterval = null;
    console.log('Event checking stopped');
  }
}

// Example usage:
// Start checking events every 30 seconds
// startEventChecking(30000);

// To stop checking:
// stopEventChecking();

