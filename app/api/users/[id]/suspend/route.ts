import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { userService } from '@/lib/user-service';

// POST /api/users/[id]/suspend - Admin: Suspend user account
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Suspend user
    const user = await userService.suspendUser(params.id);

    return NextResponse.json({
      success: true,
      message: 'User suspended successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        status: user.status,
      },
    });
  } catch (error: any) {
    console.error('Error suspending user:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to suspend user' },
      { status: 500 }
    );
  }
}