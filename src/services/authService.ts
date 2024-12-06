import { prisma } from "../lib/prisma";
const bcrypt = require("bcrypt");
import jwt from "jsonwebtoken";

//   static async loginOrRegisterUser(
// name: string,
// email: string,
// idToken: string,
// profileImage: string,
// verifierId: string,
// walletAddress: string
//   ) {
// try {
// const user = await prisma.user.upsert({
//   where: { walletAddress },
//   create: {
//     username: name,
//     walletAddress: walletAddress,
//     idToken: idToken,
//   },
//   update: {},
// });
// return user;
// } catch (error) {
//   console.error("Error during login/register:", error);
//   throw new Error("Failed to log in or register user");
// }
//   }
export const loginWithWallet = async (data: {
  name: string;
  email: string;
  idToken: string;
  profileImage: string;
  verifierId: string;
  walletAddress: string;
}) => {
  try {
    const { name, idToken, email, profileImage, verifierId, walletAddress } =
      data;
    const existingUser = await prisma.user.findUnique({
      where: { idToken },
    });

    const existingWalletUser = await prisma.user.findUnique({
      where: { walletAddress },
    });

    if (existingUser || existingWalletUser)
      throw new Error("User already exists");

    const newUser = await prisma.user.create({
      data: {
        idToken: idToken,
        username: name,
        email: email,
        walletAddress: walletAddress,
        profileImage: profileImage,
        verifierId: verifierId,
      },
    });

    return { message: "User registered successfully", user: newUser };
  } catch (error) {
    console.error("Error during login/register:", error);
    throw new Error("Failed to log in or register user");
  }
};

export const registerUserInfo = async (data: {
  firstName: string;
  middleName: string;
  lastName: string;
  address: {
    street: string;
    street2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  email: string;
  phone: string;
  role: string;
}) => {
  try {
    console.log(data);
    
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (!existingUser) {
      throw new Error("User provided with email does not exist.");
    }
    const updatedUser = await prisma.user.update({
      where: { id: existingUser.id },
      data: {
        firstName: data.firstName,
        middleName: data.middleName || null,
        lastName: data.lastName,
        phone: data.phone,
        role: data.role,
        address: {
          create: {
            street: data.address.street,
            street2: data.address.street2 || null,
            city: data.address.city,
            state: data.address.state,
            zip: data.address.zip,
            country: data.address.country,
          },
        },
      },
    });

    console.log(updatedUser);
    return updatedUser;
  } catch (error: any) {
    console.error("Error updating user information:", error);
    throw new Error("Failed to update user information.");
  }
};

export const getUserByWalletAddress = async (walletAddress: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: { walletAddress },
    });

    return user;
  } catch (error) {
    console.log("Error Fetching user by wallet address:", error);
    throw new Error("Failed to fetch user");
  }
};

// export const signin = async (email: string, password: string) => {
//   const user = await prisma.user.findUnique({ where: { email } });

//   if (!user) throw new Error("User not found");

//   const isPasswordValid = await bcrypt.compare(password, user.password);

//   if (!isPasswordValid) throw new Error("Invalid Credentials");

//   const { role } = user;

//   if (!["Creator", "Buyer"].includes(role)) {
//     throw new Error("Unauthorized role!");
//   }

//   const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
//     expiresIn: "1h",
//   });
//   return { token, user, role };
// };

// export const signup = async (data: {
//   firstName: string;
//   middleName?: string;
//   lastName: string;
//   birthDate: { month: string; day: string; year: string };
//   gender: string;
//   address: {
//     street: string;
//     street2?: string;
//     city: string;
//     state: string;
//     zip: string;
//     country: string;
//   };
//   email: string;
//   phone: string;
//   role: string;
//   password: string;
//   socials?: {
//     twitter?: string;
//     tiktok?: string;
//     instagram?: string;
//     facebook?: string;
//     youtube?: string;
//     linkedin?: string;
//     snapchat?: string;
//   };
//   walletAddress?: string;
// }) => {
//   const {
//     firstName,
//     middleName,
//     lastName,
//     birthDate,
//     gender,
//     address,
//     email,
//     phone,
//     role,
//     password,
//     socials,
//     walletAddress,
//   } = data;

//   const existingUser = await prisma.user.findUnique({ where: { email } });
//   if (existingUser) throw new Error("User already exists");

//   const hashedPassword = await bcrypt.hash(password, 10);

//   const newUser = await prisma.user.create({
//     data: {
//       firstName,
//       middleName: middleName || null,
//       lastName,
//       email,
//       phone,
//       role,
//       walletAddress: walletAddress || null,
//       address: {
//         create: {
//           street: address.street,
//           street2: address.street2 || null,
//           city: address.city,
//           state: address.state,
//           zip: address.zip,
//           country: address.country,
//         },
//       },
//       socials: socials
//         ? {
//             create: {
//               twitter: socials.twitter || "",
//               tiktok: socials.tiktok || "",
//               instagram: socials.instagram || "",
//               facebook: socials.facebook || "",
//               youtube: socials.youtube || "",
//               linkedin: socials.linkedin || "",
//               snapchat: socials.snapchat || "",
//             },
//           }
//         : undefined,
//     },
//   });

//   return { message: "User registered successfully", user: newUser };
// };
