import { auth } from '@clerk/nextjs/server';
import { clerkClient } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ isAdmin: false });
    }

    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const role = user.privateMetadata?.role as string | undefined;
    
    return NextResponse.json({ 
      isAdmin: role === 'admin',
      role 
    });
  } catch (error) {
    console.error('Admin 체크 API 에러:', error);
    return NextResponse.json({ isAdmin: false }, { status: 500 });
  }
}