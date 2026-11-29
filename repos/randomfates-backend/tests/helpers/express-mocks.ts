import type { NextFunction, Request, Response } from "express";
import { jest } from "@jest/globals";

type JestMock = ReturnType<typeof jest.fn>;

export const expressMocks = (next: JestMock): {
  req: Request;
  res: Response;
  next: NextFunction;
} => ({
  req: {} as Request,
  res: {} as Response,
  next: next as unknown as NextFunction,
});
