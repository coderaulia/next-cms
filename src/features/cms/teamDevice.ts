import type { NextResponse } from 'next/server';

/**
 * Marks a browser that someone of our team has logged in with, so that its visits stay out of the statistics, also after
 * the login has ended. It holds no name or number, and only our own team ever gets it.
 */
export const teamCookie = 'vanaila_team';

export function markTeamDevice(response: NextResponse) {
  response.cookies.set(teamCookie, '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 400 * 86_400
  });
  return response;
}

export const isTeamDevice = (request: Request) => new RegExp(`(^|;\\s*)${teamCookie}=1(;|$)`).test(request.headers.get('cookie') ?? '');
