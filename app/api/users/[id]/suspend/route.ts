import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { userService } from '@/lib/user-service';
import { requireRole } from '@/lib/auth-utils';

// POST /api/users/[id]/suspend - Admin: Suspend user account
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Require manager role or higher
    const { session } = await requireRole('manager');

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
    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Failed to suspend user' },
      { status: 500 }
    );
  }
}