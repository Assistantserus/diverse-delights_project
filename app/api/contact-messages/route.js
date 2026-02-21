import dbConnect from '@/utils/dbConnect';
import ContactMessage from '@/models/ContactMessage';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    await dbConnect();

    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const newMessage = new ContactMessage({ name, email, message });
    await newMessage.save();

    return NextResponse.json({ message: 'Message sent successfully!' }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    await dbConnect();

    const messages = await ContactMessage.find({});
    console.log("Messages fetched from DB:", messages);
    return NextResponse.json({ messages }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to retrieve messages' }, { status: 500 });
  }
}
