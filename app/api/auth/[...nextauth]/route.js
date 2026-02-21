import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import User from '@/models/User';
import dbConnect from '@/utils/dbConnect';
import bcrypt from 'bcrypt';

export const authOptions = {
  providers: [
    CredentialsProvider({
      async authorize(credentials) {
        await dbConnect();

        if (!credentials.email || !credentials.password) {
          throw new Error('Email and password are required');
        }

        const user = await User.findOne({ email: credentials.email });
        if (!user) throw new Error('No user found');

        const isMatch = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!isMatch) throw new Error('Invalid password');

        return {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          contactNumber: user.contactNumber,
          isAdmin: user.isAdmin,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user, session, trigger }) {
      if(trigger==='update'){
          token.id=session.user.id;
          token.firstName=session.user.firstName;
          token.lastName=session.user.lastName;
          token.contactNumber=session.user.contactNumber;
          token.isAdmin=session.user.isAdmin;
      }
      if (user) {
        token.id = user.id;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.contactNumber = user.contactNumber;
        token.isAdmin = user.isAdmin;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.firstName = token.firstName;
        session.user.lastName = token.lastName;
        session.user.contactNumber = token.contactNumber;
        session.user.isAdmin = token.isAdmin;
      } else {
        throw new Error('Session not found');
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
