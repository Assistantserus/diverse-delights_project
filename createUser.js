import dotenv from 'dotenv';
dotenv.config();

import dbConnect from './utils/dbConnect.js';
import User from './models/User.js';
import bcrypt from 'bcrypt';

const createUser = async () => {
  console.log('MongoDB URI in createUser.js:', process.env.MONGODB_URI);
  
  try {
    await dbConnect();
    console.log('Connected to MongoDB.');
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    process.exit(1); // Exit if connection fails
  }

  try {
    const password = '@JIAAS_sh0p!';
    const passwordHash = await bcrypt.hash(password, 10); // Hashing the password

    const newUser = new User({
      
      firstName: 'Diverse',
      lastName: 'Delights',
      email: 'diverse.delights.2024@gmail.com',
      passwordHash: passwordHash,
      contactNumber: '8918612491',
      isAdmin: true,
      
      // firstName: 'K. Janvee',
      // lastName: 'Rao',
      // email: 'janveerao1816@gmail.com',
      // passwordHash: passwordHash,
      // contactNumber: '6294089775',
      // isAdmin: true,

      // firstName: 'Sneha',
      // lastName: 'Parween',
      // email: 'parween24sneha@gmail.com',
      // passwordHash: passwordHash,
      // contactNumber: '9507011958',
      // isAdmin: true,
      
      // firstName: 'Avinash',
      // lastName: 'Kumar Nonia',
      // email: 'ak6301721@gmail.com',
      // passwordHash: passwordHash,
      // contactNumber: '8116237001',
      // isAdmin: true,
      
      // firstName: 'Afridi',
      // lastName: 'Khan',
      // email: 'afridi.bca1922@gmail.com',
      // passwordHash: passwordHash,
      // contactNumber: '8509765135',
      // isAdmin: true,
      
      // firstName: 'Irfan',
      // lastName: 'Ahmad',
      // email: 'irfan.2kahmad@gmail.com',
      // passwordHash: passwordHash,
      // contactNumber: '8918612491',
      // isAdmin: true,

      // firstName: 'Saif',
      // lastName: 'Ahmad',
      // email: 'irfan.99kahmad@gail.com',
      // passwordHash: passwordHash,
      // contactNumber: '8918612491',
      // isAdmin: false,

    });

    await newUser.save();
    console.log('User created successfully:', newUser);
  } catch (error) {
    console.error('Error creating user:', error);
  } finally {
    process.exit(); // Close the script
  }
};

createUser()
  .then(() => console.log('User creation process completed.'))
  .catch(err => console.error('Error during user creation:', err));
