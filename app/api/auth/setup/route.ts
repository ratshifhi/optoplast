import { NextRequest, NextResponse } from 'next/server';
import { userService } from '@/lib/user-service';

// POST /api/auth/setup - Setup account with invite token
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, password, name } = body;

    if (!token || !password) {
      return NextResponse.json(
        { error: 'Token and password are required' },
        { status: 400 }
      );
    }

    // Setup account
    const user = await userService.setupAccount(token, password, name);

    return NextResponse.json({
      success: true,
      message: 'Account setup successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error: any) {
    console.error('Error setting up account:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to setup account' },
      { status: 500 }
    );
  }
}
