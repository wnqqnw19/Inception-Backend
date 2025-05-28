import { ethers } from "ethers";
import { AuctionService } from "./auctionService";
import { BlockchainEventType, emitBlockchainEvent } from "./webSocketService";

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

    // Check for AuctionCreated events
    const auctionFilter = contract.filters.AuctionCreated();
    const auctionEvents = await contract.queryFilter(auctionFilter, fromBlock, toBlock);
    for (const event of auctionEvents) {
      if (!('args' in event)) continue; // Skip if event doesn't have args
      const { auctionId, minBid, endTime, metadataURI, paymentToken} = event.args;
      const endTimeDate = new Date(parseInt(endTime.toString()) * 1000);
      const paymentTokenUnit = Number(paymentToken.toString());

      try {
        const auctionData = {
          tokenId: Number(auctionId),
          minBid: minBid.toString(),
          endTime: endTimeDate,
          metadataURI,
          paymentTokenUnit,
          isActive: true,
        };
        
        console.log("AuctionCreateData is eventListener:", {auctionData})

        await AuctionService.createAuction(auctionData);
        
        // Emit websocket event
        emitBlockchainEvent({
          eventType: BlockchainEventType.AUCTION_CREATED,
          data: auctionData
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
      console.log("Event args:", event.args);
      const { auctionId, bidder, amount, paymentToken } = event.args;
      console.log("highest bid amount:", amount);

      try {
        const bidData = {
          auctionId: auctionId.toString(),
          highestBid: amount.toString(),
          highestBidder: bidder,
          paymentToken: paymentToken.toString()
        };
        
        console.log("BidData is eventListener:", {bidData})
        await AuctionService.updateAuction(bidData);
        
        emitBlockchainEvent({
          eventType: BlockchainEventType.BID_PLACED,
          data: bidData
        });
      } catch (dbError) {
        console.error(`Database error while saving bid for auction ${auctionId}:`, dbError);
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }

    // Check for AuctionEnded events
    const endFilter = contract.filters.AuctionEnded();
    const endEvents = await contract.queryFilter(endFilter, fromBlock, toBlock);
    for (const event of endEvents) {
      if (!('args' in event)) continue; // Skip if event doesn't have args
      const { auctionId, winner, amount, finalMetadataURI, paymentToken } = event.args;
      try {
        const endData = {
          auctionId: Number(auctionId),
          winner,
          winningBidId: amount.toString(),
          finalMetadataURI,
          paymentToken: paymentToken.toString(),
          isActive: false,
        };

        console.log("EndData is eventListener:", {endData})
        
        await AuctionService.endAuction(endData);
        
        // Emit websocket event
        emitBlockchainEvent({
          eventType: BlockchainEventType.AUCTION_ENDED,
          data: endData
        });
      } catch (dbError) {
        console.error(`Database error while ending auction ${auctionId}:`, dbError);
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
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

