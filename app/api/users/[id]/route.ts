import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { userService } from '@/lib/user-service';
import { emailService } from '@/lib/email-service';
import { requireRole, getUserRole, canEditUsers } from '@/lib/auth-utils';

// GET /api/users/[id] - Get user by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Require manager role or higher
    const { session } = await requireRole('manager');

    const user = await userService.getById(params.id);
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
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
      lastLogin: user.lastLogin,
      createdBy: user.createdBy,
    };

    return NextResponse.json(sanitizedUser);
  } catch (error: any) {
    console.error('Error fetching user:', error);
    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

// PUT /api/users/[id] - Update user
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Require manager role or higher
    const { session, userRole } = await requireRole('manager');

    const body = await request.json();
    const { name, role, status } = body;

    // Check if user can edit users (managers and admins can)
    if (!canEditUsers(userRole)) {
      return NextResponse.json(
        { error: 'You do not have permission to edit users' },
        { status: 403 }
      );
    }

    const user = await userService.update(params.id, {
      name,
      role,
      status,
    });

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

    return NextResponse.json(sanitizedUser);
  } catch (error: any) {
    console.error('Error updating user:', error);
    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Failed to update user' },
      { status: 500 }
    );
  }
}

// DELETE /api/users/[id] - Delete user
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Require manager role or higher
    const { session, userRole } = await requireRole('manager');

    // Check if user can edit users (managers and admins can)
    if (!canEditUsers(userRole)) {
      return NextResponse.json(
        { error: 'You do not have permission to delete users' },
        { status: 403 }
      );
    }

    await userService.delete(params.id);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting user:', error);
    if (error.message === 'Unauthorized' || error.message === 'Insufficient permissions') {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json(
      { error: error.message || 'Failed to delete user' },
      { status: 500 }
    );
  }
}
