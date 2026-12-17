import rateLimit, { ipKeyGenerator } from "express-rate-limit";

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 deqiqe
  max: 1000, // Hər IP-dən maksimum 1000 sorğu
  standardHeaders: true, // Rate limit məlumatlarını header-də qaytarır
  legacyHeaders: false, // Köhnə X-RateLimit başlıqlarını söndürür
  skip: (req) => req.method === "OPTIONS", // Preflight sorğularını sayğaca daxil etmir
  message: {
    success: false,
    message: "Çox sayda sorğu göndərildi. Zəhmət olmasa bir az gözləyin.",
  },
});

// Giriş və qeydiyyat üçün daha sərt limit (Məsələn: 1 dəqiqədə 5 cəhd)
export const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 dəqiqə
  max: 5, // Maksimum 5 uğursuz cəhd
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.method === "OPTIONS",
  skipSuccessfulRequests: true, // Yalnız uğursuz (4xx/5xx) cəhdləri sayır
  keyGenerator: (req) => `${ipKeyGenerator(req.ip!)}:${req.body?.email ?? ""}`,
  message: {
    success: false,
    message:
      "Çox sayda cəhd edildi. Zəhmət olmasa 1 dəqiqə sonra yenidən sınayın.",
  },
});

// İstifadəçi üzrə, real limit -- istifadechi daxil olduqda sonra user.id olur token decode olunur
export const userLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String((req as any).user.id),
});
