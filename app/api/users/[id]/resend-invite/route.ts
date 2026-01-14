import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { userService } from '@/lib/user-service';
import { emailService } from '@/lib/email-service';

// POST /api/users/[id]/resend-invite - Resend invitation email
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession();
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user
    const user = await userService.getById(params.id);
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Resend invite
    const inviteToken = await userService.resendInvite(params.id);

    // Send email
    try {
      await emailService.sendInviteEmail({
        to: user.email,
        name: user.name,
        inviteToken,
        invitedBy: session.user?.name || undefined,
      });
    } catch (emailError) {
      console.error('Failed to send invite email:', emailError);
      return NextResponse.json(
        { error: 'Failed to send invite email' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, message: 'Invite sent successfully' });
  } catch (error: any) {
    console.error('Error resending invite:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to resend invite' },
      { status: 500 }
    );
  }
}
