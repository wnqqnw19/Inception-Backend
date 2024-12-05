import { prisma } from "../lib/prisma";
const bcrypt = require("bcrypt");
import jwt from "jsonwebtoken";

//   static async loginOrRegisterUser(
//     name: string,
//     email: string,
//     idToken: string,
//     profileImage: string,
//     verifierId: string,
//     walletAddress: string
//   ) {
//     try {
//       // const user = await prisma.user.upsert({
//       //   where: { walletAddress },
//       //   create: {
//       //     username: name,
//       //     walletAddress: walletAddress,
//       //     idToken: idToken,
//       //   },
//       //   update: {},
//       // });
//       // return user;
//     } catch (error) {
//       console.error("Error during login/register:", error);
//       throw new Error("Failed to log in or register user");
//     }
//   }

//   static async getUserByWalletAddress(walletAddress: string) {
//     try {
//       const user = await prisma.user.findUnique({
//         where: { walletAddress },
//       });

//       return user;
//     } catch (error) {
//       console.log("Error Fetching user by wallet address:", error);
//       throw new Error("Failed to fetch user");
//     }
//   }

export const signin = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) throw new Error("User not found");

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) throw new Error("Invalid Credentials");

  const { role } = user;

  if (!["Creator", "Buyer"].includes(role)) {
    throw new Error("Unauthorized role!");
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
    expiresIn: "1h",
  });
  return { token, user, role };
};

export const signup = async (data: {
  firstName: string;
  middleName?: string;
  lastName: string;
  birthDate: { month: string; day: string; year: string };
  gender: string;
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
  password: string;
  socials?: {
    twitter?: string;
    tiktok?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
    linkedin?: string;
    snapchat?: string;
  };
  walletAddress?: string;
}) => {
  const {
    firstName,
    middleName,
    lastName,
    birthDate,
    gender,
    address,
    email,
    phone,
    role,
    password,
    socials,
    walletAddress,
  } = data;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) throw new Error("User already exists");

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await prisma.user.create({
    data: {
      firstName,
      middleName: middleName || null,
      lastName,
      gender,
      email,
      phone,
      role,
      password: hashedPassword,
      walletAddress: walletAddress || null,
      birthDate: {
        create: {
          year: birthDate.year,
          month: birthDate.month,
          day: birthDate.day,
        },
      },
      address: {
        create: {
          street: address.street,
          street2: address.street2 || null,
          city: address.city,
          state: address.state,
          zip: address.zip,
          country: address.country,
        },
      },
      socials: socials
        ? {
            create: {
              twitter: socials.twitter || "",
              tiktok: socials.tiktok || "",
              instagram: socials.instagram || "",
              facebook: socials.facebook || "",
              youtube: socials.youtube || "",
              linkedin: socials.linkedin || "",
              snapchat: socials.snapchat || "",
            },
          }
        : undefined,
    },
  });

  return { message: "User registered successfully", user: newUser };
};
