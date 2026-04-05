import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

const JWT_SECRET: string = process.env.JWT_SECRET as string;
const JWT_ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '15m';
const JWT_REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || '7d';

// Company Registration
router.post('/company/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if company already exists
    const existingCompany = await prisma.company.findUnique({
      where: { email }
    });

    if (existingCompany) {
      return res.status(400).json({ error: 'Company already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create company
    const company = await prisma.company.create({
      data: {
        name,
        email,
        password: hashedPassword
      }
    });

    // Create default admin user
    const adminUser = await prisma.companyUser.create({
      data: {
        companyId: company.id,
        name: 'Admin',
        email,
        password: hashedPassword,
        role: 'admin'
      }
    });

    // Generate tokens
    const accessToken = jwt.sign(
      {
        id: adminUser.id,
        email: adminUser.email,
        companyId: company.id,
        role: adminUser.role
      },
      JWT_SECRET,
      { expiresIn: JWT_ACCESS_EXPIRY } as jwt.SignOptions
    );

    const refreshToken = jwt.sign(
      { id: adminUser.id },
      JWT_SECRET,
      { expiresIn: JWT_REFRESH_EXPIRY } as jwt.SignOptions
    );

    res.status(201).json({
      message: 'Company registered successfully',
      accessToken,
      refreshToken,
      user: {
        id: adminUser.id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role,
        companyId: company.id
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Company Login
router.post('/company/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.companyUser.findUnique({
      where: { email },
      include: { company: true }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate tokens
    const accessToken = jwt.sign(
      {
        id: user.id,
        email: user.email,
        companyId: user.companyId,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: JWT_ACCESS_EXPIRY } as jwt.SignOptions
    );

    const refreshToken = jwt.sign(
      { id: user.id },
      JWT_SECRET,
      { expiresIn: JWT_REFRESH_EXPIRY } as jwt.SignOptions
    );

    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
        company: {
          id: user.company.id,
          name: user.company.name,
          plan: user.company.plan
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Refresh Token
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ error: 'Refresh token required' });
    }

    const decoded = jwt.verify(refreshToken, JWT_SECRET) as any;
    const user = await prisma.companyUser.findUnique({
      where: { id: decoded.id },
      include: { company: true }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    const accessToken = jwt.sign(
      {
        id: user.id,
        email: user.email,
        companyId: user.companyId,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: JWT_ACCESS_EXPIRY } as jwt.SignOptions
    );

    res.json({ accessToken });
  } catch (error) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

// Candidate Auth Code Verification
router.post('/candidate/verify', async (req, res) => {
  try {
    const { token, authCode } = req.body;

    // Find candidate by magic link token
    const candidate = await prisma.candidate.findFirst({
      where: {
        magicLinkToken: token,
        authCode: authCode
      },
      include: {
        template: true,
        company: true
      }
    });

    if (!candidate) {
      return res.status(401).json({ error: 'Invalid token or auth code' });
    }

    // Check if token is expired (48 hours)
    const tokenAge = Date.now() - candidate.createdAt.getTime();
    const maxAge = 48 * 60 * 60 * 1000; // 48 hours in milliseconds

    if (tokenAge > maxAge) {
      return res.status(401).json({ error: 'Token expired' });
    }

    // Generate session token for interview
    const sessionToken = jwt.sign(
      {
        candidateId: candidate.id,
        sessionType: 'interview'
      },
      JWT_SECRET,
      { expiresIn: '24h' } as jwt.SignOptions
    );

    res.json({
      sessionToken,
      candidate: {
        id: candidate.id,
        name: candidate.name,
        roleApplied: candidate.roleApplied,
        template: {
          id: candidate.template.id,
          name: candidate.template.name,
          introScript: candidate.template.introScript
        },
        company: {
          name: candidate.company.name,
          logoUrl: candidate.company.logoUrl
        }
      }
    });
  } catch (error) {
    console.error('Candidate verification error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;