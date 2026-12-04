import { createHmac, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { envs } from '../config/envs.js';

export const sessionCookie = 'aguafix_session';
export const sessionDuration = 8 * 60 * 60 * 1000;

export interface SessionUser {
  id: string;
  isMunicipal: boolean;
}

@Injectable()
export class SessionService {
  create(userId: string): string {
    const expiresAt = Date.now() + sessionDuration;
    const data = `${userId}.${expiresAt}`;
    return `${data}.${this.sign(data).toString('base64url')}`;
  }

  verify(cookieHeader?: string): SessionUser | undefined {
    const token = cookieHeader
      ?.split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(`${sessionCookie}=`))
      ?.slice(sessionCookie.length + 1);
    const fields = token?.split('.');
    if (!fields || fields.length !== 3) return;

    const [id, expiresAt, signature] = fields;
    if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id)) return;
    if (!/^\d{13}$/.test(expiresAt) || Number(expiresAt) <= Date.now()) return;
    if (!/^[\w-]{43}$/.test(signature)) return;

    const candidate = Buffer.from(signature, 'base64url');
    const expected = this.sign(`${id}.${expiresAt}`);
    if (!timingSafeEqual(candidate, expected)) return;

    return { id, isMunicipal: envs.auth.municipalUserIds.includes(id.toLowerCase()) };
  }

  private sign(data: string): Buffer {
    return createHmac('sha256', envs.auth.sessionSecret!).update(data).digest();
  }
}
