import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import { UserModel } from '../models';
import { formatPaginatedResult, notDeleted, parsePagination } from '../utils/mongoHelpers';

export class AuthController {
  static register = asyncHandler(async (req: Request, res: Response) => {
    const result = await AuthService.registerUser({
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
    res.status(201).json(result);
  });

  static login = asyncHandler(async (req: Request, res: Response) => {
    const result = await AuthService.loginUser({
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
    res.status(200).json(result);
  });

  static clerkExchange = asyncHandler(async (req: Request, res: Response) => {
    const result = await AuthService.exchangeClerkSession({
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
    res.status(200).json(result);
  });

  static refresh = asyncHandler(async (req: Request, res: Response) => {
    const result = await AuthService.refreshAccessToken(
      req.body.refreshToken,
      req.headers['user-agent']
    );
    res.status(200).json(result);
  });

  static logout = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await AuthService.logoutSession(req.user!.id, req.body?.refreshToken);
    res.status(200).json(result);
  });

  static getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await AuthService.getMe(req.user!.id);
    res.status(200).json(user);
  });

  static updateConsent = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await AuthService.updateConsent(req.user!.id, req.body, req.ip);
    res.status(200).json(result);
  });

  static exportMyData = asyncHandler(async (req: AuthRequest, res: Response) => {
    const bundle = await AuthService.exportPersonalData(req.user!.id, req.ip);
    res.setHeader('Content-Disposition', 'attachment; filename="adaptlearn-personal-export.json"');
    res.status(200).json(bundle);
  });

  static deleteMyAccount = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await AuthService.softDeleteAccount(req.user!.id, req.ip);
    res.status(200).json(result);
  });

  static listUsers = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit);
    const roleFilter = req.query.role ? { role: String(req.query.role).toUpperCase() } : {};
    const query = { ...notDeleted, ...roleFilter };

    const [users, total] = await Promise.all([
      UserModel.find(query)
        .select('-passwordHash -refreshSessions')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      UserModel.countDocuments(query),
    ]);

    res.status(200).json(formatPaginatedResult(users, total, page, limit));
  });
}
