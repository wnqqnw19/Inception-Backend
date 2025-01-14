import { timeStamp } from "console";
import { prisma } from "../lib/prisma";
export class AuctionService {
  static async RegisterUserListItems(
    age: string,
    location: string,
    profession: string,
    talent: string,
    auctionItem: string
  ) {
    try {
      const userListItem = await prisma.userListItem.create({
        data: {
          age: Number(age),
          location: location,
          profession: profession,
          talent: talent,
          auctionItem: auctionItem,
        },
      });

      return userListItem;
    } catch (error) {
      console.error("Error during registering user list items:", error);
      throw new Error("Failed to register user list items");
    }
  }
}

export const updateAuction = (auctionId: string, newBid: number) => {
  const message = JSON.stringify({ auctionId, newBid, timeStamp: Date.now() });
  console.log(`Auction ${auctionId} updated with new bid ${newBid}`);
};
