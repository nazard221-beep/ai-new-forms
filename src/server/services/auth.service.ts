import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { db } from '@/server/db/client'
import { TRPCError } from '@trpc/server'

const JWT_SECRET = process.env.JWT_SECRET || 'development-secret-change-in-production'

export class AuthService {
    async register(email: string, password: string, fullName: string) {
        // Check if user exists
        const existing = await db.user.findUnique({
            where: { email },
        })

        if (existing) {
            throw new TRPCError({
                code: 'CONFLICT',
                message: 'User with this email already exists',
            })
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12)

        // Create user
        const user = await db.user.create({
            data: {
                email,
                passwordHash,
                fullName,
            },
            select: {
                id: true,
                email: true,
                fullName: true,
                avatarUrl: true,
                createdAt: true,
            },
        })

        // Generate token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        )

        return {
            user,
            token,
        }
    }

    async login(email: string, password: string) {
        // Find user
        const user = await db.user.findUnique({
            where: { email },
        })

        if (!user) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: 'Invalid credentials',
            })
        }

        // Verify password
        const valid = await bcrypt.compare(password, user.passwordHash)

        if (!valid) {
            throw new TRPCError({
                code: 'UNAUTHORIZED',
                message: 'Invalid credentials',
            })
        }

        // Update last login
        await db.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        })

        // Generate token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        )

        return {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                avatarUrl: user.avatarUrl,
            },
            token,
        }
    }

    async verifyToken(token: string) {
        try {
            const payload = jwt.verify(token, JWT_SECRET) as {
                userId: string
                email: string
            }
            return payload
        } catch (error) {
            throw new TRPCError({
                code: 'UNAUTHORIZED',
                message: 'Invalid or expired token',
            })
        }
    }

    async getCurrentUser(userId: string) {
        const user = await db.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                fullName: true,
                avatarUrl: true,
                emailVerified: true,
                createdAt: true,
            },
        })

        if (!user) {
            throw new TRPCError({
                code: 'NOT_FOUND',
                message: 'User not found',
            })
        }

        return user
    }
}

export const authService = new AuthService()
