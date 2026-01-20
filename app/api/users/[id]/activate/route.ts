import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { userService } from '@/lib/user-service';
import { emailService } from '@/lib/email-service';
import { requireRole } from '@/lib/auth-utils';

// POST /api/users/[id]/activate - Admin: Activate user with temporary password
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Require manager role or higher
    const { session } = await requireRole('manager');

    // Get user to activate
    const user = await userService.getById(params.id);
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Generate temporary password and activate user
    const tempPassword = await userService.generateTemporaryPassword(params.id);

    // Send temporary password email
    try {
      await emailService.sendTemporaryPasswordEmail(
        user.email,
        user.name,
        tempPassword
      );
    } catch (emailError) {
      console.error('Failed to send temporary password email:', emailError);
      // Continue even if email fails - admin can copy password
    }

    return NextResponse.json({
      success: true,
      message: 'User activated successfully',
      tempPassword: tempPassword, // Return for admin to copy
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        status: 'active',
      },
    });
  } catch (error: any) {
    console.error('Error activating user:', error);
    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Failed to activate user' },
      { status: 500 }
    );
  }
}