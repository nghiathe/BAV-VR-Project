import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import type { CorsOptions } from "@nestjs/common/interfaces/external/cors-options.interface";
import { AppModule } from "./app.module";
import { ResponseTransformInterceptor } from "./common/interceptors/response-transform.interceptor";
import { AllExceptionsFilter } from "./common/filters/http-exception.filter";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import helmet from "helmet";
import * as bodyParser from "body-parser";
import { join } from "path";
import * as express from "express";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const devOrigins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
  ];
  const rawAllowed = process.env.CORS_ALLOW_ORIGINS || "";
  const envOrigins = rawAllowed.split(",").map((o) => o.trim()).filter(Boolean);
  const allowedOrigins =
    envOrigins.length > 0
      ? new Set(envOrigins)
      : new Set(process.env.NODE_ENV === "production" ? [] : devOrigins);

  const uploadsDir = process.env.UPLOAD_DIR || join(process.cwd(), "uploads");
  app.use("/uploads", (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
    } else if (!origin) {
      res.setHeader("Access-Control-Allow-Origin", "*");
    }
    next();
  });
  app.use(
    "/uploads",
    express.static(uploadsDir, {
      maxAge: "1y",
      immutable: true,
    }),
  );

  app.setGlobalPrefix("api");

  app.use(
    helmet({
      referrerPolicy: { policy: "no-referrer" },
      crossOriginOpenerPolicy: { policy: "same-origin" },
      crossOriginResourcePolicy: { policy: "cross-origin" },
      contentSecurityPolicy: false,
      hidePoweredBy: true,
      frameguard: { action: "deny" },
      hsts:
        process.env.NODE_ENV === "production" ? { maxAge: 15552000 } : false,
    }),
  );

  app.use(bodyParser.json({ limit: "10mb" }));
  app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));

  if (process.env.NODE_ENV === "production") {
    const clientPath = join(__dirname, "client");
    app.use(express.static(clientPath, { index: false }));
    app.use((req, res, next) => {
      if (
        req.method === "GET" &&
        !req.path.startsWith("/api") &&
        !req.path.startsWith("/uploads")
      ) {
        return res.sendFile(join(clientPath, "index.html"));
      }
      next();
    });
  }

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      skipMissingProperties: true,
      skipNullProperties: true,
    }),
  );

  app.useGlobalInterceptors(new ResponseTransformInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());

  const corsOptions: CorsOptions = {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      return allowedOrigins.has(origin)
        ? callback(null, true)
        : callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Accept",
      "X-Requested-With",
    ],
    preflightContinue: false,
    optionsSuccessStatus: 200,
    maxAge: 86400,
  };
  app.enableCors(corsOptions);

  const enableSwagger =
    process.env.ENABLE_SWAGGER === "true" ||
    process.env.NODE_ENV !== "production";
  if (enableSwagger) {
    const config = new DocumentBuilder()
      .setTitle("Base Project API")
      .setDescription("Full stack base. Auth: JWT Bearer from /api/auth/login.")
      .setVersion("1.0.0")
      .addBearerAuth(
        { type: "http", scheme: "bearer", bearerFormat: "JWT" },
        "JWT-auth",
      )
      .addTag("Authentication")
      .addTag("Health")
      .addTag("Posts")
      .build();
    const document = SwaggerModule.createDocument(app, config, {
      operationIdFactory: (_, methodKey) => methodKey,
    });
    SwaggerModule.setup("api/docs", app, document, {
      swaggerOptions: { persistAuthorization: true },
    });
  }

  const port = process.env.PORT || 3000;
  await app.listen(port, "0.0.0.0");
  console.log(`Server running on http://0.0.0.0:${port}`);
  if (enableSwagger) console.log(`Swagger: http://localhost:${port}/api/docs`);
}

bootstrap();
