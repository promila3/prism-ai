import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import MemoryStore from "memorystore";
import {
  analyzePresenceImage,
  detectRedFlags,
  generateBoundaryResponses,
} from "./minimax";
import {
  analyzePresenceSchema,
  detectFlagsSchema,
  generateResponseSchema,
} from "@shared/schema";

const SessionStore = MemoryStore(session);

const SESSION_SECRET = process.env.SESSION_SECRET || "prism-session-secret-dev";

declare module "express-session" {
  interface SessionData {
    authenticated: boolean;
    token: string;
  }
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.session?.authenticated) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(
    session({
      store: new SessionStore({ checkPeriod: 86400000 }),
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: false,
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: "lax",
      },
    })
  );

  app.get("/api/auth/login", (req: Request, res: Response) => {
    req.session.authenticated = true;
    req.session.token = "bem-session";
    req.session.save(() => {
      res.redirect("/dashboard");
    });
  });

  app.get("/api/auth/bem-signup", (_req: Request, res: Response) => {
    res.redirect("https://app.bem.ai/auth/sign-up");
  });

  app.get("/api/auth/callback", (req: Request, res: Response) => {
    const token =
      (req.query.token as string) ||
      (req.query.access_token as string) ||
      (req.query.code as string);

    if (!token) {
      return res.redirect("/login?error=no_token");
    }

    req.session.authenticated = true;
    req.session.token = token;
    req.session.save(() => {
      res.redirect("/dashboard");
    });
  });

  app.get("/api/auth/me", (req: Request, res: Response) => {
    if (req.session?.authenticated) {
      return res.json({ authenticated: true });
    }
    return res.status(401).json({ authenticated: false });
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.clearCookie("connect.sid");
      return res.json({ success: true });
    });
  });

  app.post("/api/analyze-presence", requireAuth, async (req: Request, res: Response) => {
    try {
      const parsed = analyzePresenceSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: parsed.error.errors[0]?.message || "Invalid input",
        });
      }

      const { image, context } = parsed.data;

      if (!image || image.length > 10 * 1024 * 1024) {
        return res.status(400).json({ message: "Image is required and must be under 10MB" });
      }

      const result = await analyzePresenceImage(image, context);
      return res.json(result);
    } catch (err: any) {
      console.error("Presence analysis error:", err);
      return res.status(500).json({ message: err.message || "Analysis failed" });
    }
  });

  app.post("/api/detect-flags", requireAuth, async (req: Request, res: Response) => {
    try {
      const parsed = detectFlagsSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: parsed.error.errors[0]?.message || "Invalid input",
        });
      }

      const { message, contextMode } = parsed.data;
      const result = await detectRedFlags(message, contextMode);
      return res.json(result);
    } catch (err: any) {
      console.error("Flag detection error:", err);
      return res.status(500).json({ message: err.message || "Detection failed" });
    }
  });

  app.post("/api/generate-response", requireAuth, async (req: Request, res: Response) => {
    try {
      const parsed = generateResponseSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: parsed.error.errors[0]?.message || "Invalid input",
        });
      }

      const { originalMessage, flagAnalysis, contextMode } = parsed.data;
      const result = await generateBoundaryResponses(
        originalMessage,
        flagAnalysis as any,
        contextMode
      );
      return res.json(result);
    } catch (err: any) {
      console.error("Response generation error:", err);
      return res.status(500).json({ message: err.message || "Generation failed" });
    }
  });

  return httpServer;
}
