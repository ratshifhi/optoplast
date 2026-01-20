import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { userService } from '@/lib/user-service';
import { emailService } from '@/lib/email-service';
import { requireRole, getUserRole, canCreateRole } from '@/lib/auth-utils';

// GET /api/users - Get all users
export async function GET(request: NextRequest) {
  try {
    // Require manager role or higher
    const { session } = await requireRole('manager');

    const users = await userService.getAll();
    
    // Remove sensitive data
    const sanitizedUsers = users.map(user => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastLogin: user.lastLogin,
      createdBy: user.createdBy,
    }));

    return NextResponse.json(sanitizedUsers);
  } catch (error: any) {
    console.error('Error fetching users:', error);
    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

// POST /api/users - Create new user
export async function POST(request: NextRequest) {
  try {
    // Require manager role or higher
    const { session, userRole } = await requireRole('manager');

    const body = await request.json();
    const { email, name, role, password, sendInvite } = body;

    if (!email || !name || !role) {
      return NextResponse.json(
        { error: 'Email, name, and role are required' },
        { status: 400 }
      );
    }

    // Check if user can create this role
    if (!canCreateRole(userRole, role)) {
      return NextResponse.json(
        { error: 'You do not have permission to create users with this role' },
        { status: 403 }
      );
    }

    // Create user
    const user = await userService.create(
      {
        email,
        name,
        role,
        password,
        sendInvite,
      },
      session.user?.email || undefined
    );

    // Send invite email if requested
    if (sendInvite && user.inviteToken) {
      try {
        await emailService.sendInviteEmail({
          to: user.email,
          name: user.name,
          inviteToken: user.inviteToken,
          invitedBy: session.user?.name || undefined,
        });
      } catch (emailError) {
        console.error('Failed to send invite email:', emailError);
        // Don't fail the request if email fails
      }
    }

    // Remove sensitive data
    const sanitizedUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return NextResponse.json(sanitizedUser, { status: 201 });
  } catch (error: any) {
    console.error('Error creating user:', error);
    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Failed to create user' },
      { status: 500 }
    );
  }
}
