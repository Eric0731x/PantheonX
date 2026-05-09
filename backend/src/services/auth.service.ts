import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Member } from '../models/Member';
import { genId } from '../utils/id';
import { encrypt } from '../utils/crypto';
import { BizError } from '../utils/errors';
import { track } from '../utils/tracker';

const BCRYPT_ROUNDS = 10;

export async function register(
  email: string,
  password: string,
  nickname: string,
  phone?: string,
): Promise<{ token: string; member: Partial<typeof Member.prototype> }> {
  const existing = await Member.findOne({ where: { email } });
  if (existing) throw new BizError(3001, '邮箱已被注册');

  const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const encryptedPhone = phone ? encrypt(phone) : null;

  const member = await Member.create({
    member_id: genId(),
    email,
    phone: encryptedPhone,
    nickname,
    password: hashedPassword,
    role: 'member',
    member_level: 'L1',
    growth_value: 0,
    points: 0,
    member_status: 'active',
  });

  const token = signToken(member);

  track({ event: 'auth.register', actor_id: member.member_id, meta: { email } });

  return { token, member: sanitizeMember(member) };
}

export async function login(
  email: string,
  password: string,
): Promise<{ token: string; member: Partial<typeof Member.prototype> }> {
  const member = await Member.findOne({ where: { email } });
  if (!member) throw new BizError(3002, '邮箱或密码错误');
  if (member.member_status === 'frozen') throw new BizError(3003, '账号已被冻结');

  const match = await bcrypt.compare(password, member.password);
  if (!match) throw new BizError(3002, '邮箱或密码错误');

  const token = signToken(member);

  track({ event: 'auth.login', actor_id: member.member_id, actor_role: member.role });

  return { token, member: sanitizeMember(member) };
}

function signToken(member: Member): string {
  return jwt.sign(
    { member_id: member.member_id, role: member.role, email: member.email },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN ?? '7d' } as jwt.SignOptions,
  );
}

export function sanitizeMember(member: Member): Partial<MemberAttributes> {
  const { password: _pw, phone: _ph, ...safe } = member.toJSON();
  return safe;
}

// Re-export for controller convenience
import { MemberAttributes } from '../models/Member';
