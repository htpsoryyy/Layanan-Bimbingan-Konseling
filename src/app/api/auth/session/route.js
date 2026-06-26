import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const sessionCookie = request.cookies.get('user_session');
    
    if (!sessionCookie) {
      return NextResponse.json(
        { message: 'No session found' },
        { status: 401 }
      );
    }
    
    // Parse session cookie
    const userData = JSON.parse(sessionCookie.value);
    
    return NextResponse.json({
      success: true,
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.username || userData.name,
        role: userData.role
      }
    });
  } catch (error) {
    console.error('Session error:', error);
    return NextResponse.json(
      { message: 'Error reading session', error: error.message },
      { status: 500 }
    );
  }
}