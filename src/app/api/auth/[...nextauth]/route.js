import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

import User from "@/src/models/user";
import { connectToDB } from "@/src/utils/database";

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_ID, 
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],

  callbacks: {
    async signIn({ user }) {
      try {
        await connectToDB();

        if (!user?.email) {
          console.log("No email found from Google");
          return false;
        }

        const userExists = await User.findOne({ email: user.email });

        if (!userExists) {
          await User.create({
            email: user.email,
            username: user.name?.replace(/\s/g, "").toLowerCase(),
            image: user.image,
          });
        }

        return true; 
      } catch (error) {
        console.error("SIGNIN ERROR:", error);
        return false; 
      }
    },

    async session({ session }) {
      const sessionUser = await User.findOne({
        email: session.user.email,
      });

      if (sessionUser) {
        session.user.id = sessionUser._id.toString();
      }

      return session;
    },
  },
});

export { handler as GET, handler as POST };
