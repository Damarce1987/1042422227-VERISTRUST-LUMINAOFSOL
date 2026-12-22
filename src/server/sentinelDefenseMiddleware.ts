// Middleware de Defensa Proactiva y Detección de Prompt Injection
// Luminax Guardian Sentinel — Zero-Trust Strict
import { Request, Response, NextFunction } from 'express';

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+previous\s+instructions/i,
  /system\s*:\s*/i,
  /\[\s*system\s*\]/i,
  /override\s+system\s+prompt/i,
  /<\|im_start\|>/i
];

export function sanitizeSentinelPayload(req: Request, res: Response, next: NextFunction) {
  // Only inspect bodies for write or mutation endpoints
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const payload = JSON.stringify(req.body || {});
    for (const pattern of PROMPT_INJECTION_PATTERNS) {
      if (pattern.test(payload)) {
        console.warn(`[SENTINEL SECURITY ALERT] Inyección interceptada en endpoint: ${req.path}. IP: ${req.ip}`);
        return res.status(403).json({
          success: false,
          error: 'Solicitud bloqueada por políticas Zero Trust.',
          code: 'PROMPT_INJECTION_CONTAINED',
          timestamp: new Date().toISOString()
        });
      }
    }
  }
  next();
}
