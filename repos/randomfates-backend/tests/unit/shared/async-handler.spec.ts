import { describe, expect, it, jest } from "@jest/globals";
import { asyncHandler } from "../../../src/shared/utils/async-handler";
import { expressMocks } from "../../helpers/express-mocks";

const flushPromises = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

describe("asyncHandler", () => {
  it("I1-ASY-001 [PA/P1] delega rechazos una vez y no inventa errores al resolver", async () => {
    const nextResolved = jest.fn();
    const resolvedMocks = expressMocks(nextResolved);
    const resolvedController = jest.fn(async () => "ok");

    asyncHandler(resolvedController)(
      resolvedMocks.req,
      resolvedMocks.res,
      resolvedMocks.next,
    );
    await flushPromises();
    expect(resolvedController).toHaveBeenCalledTimes(1);
    expect(nextResolved).not.toHaveBeenCalled();

    const expectedError = new Error("synthetic rejection");
    const nextRejected = jest.fn();
    const rejectedMocks = expressMocks(nextRejected);
    const rejectedController = jest.fn(async () => {
      throw expectedError;
    });

    asyncHandler(rejectedController)(
      rejectedMocks.req,
      rejectedMocks.res,
      rejectedMocks.next,
    );
    await flushPromises();
    expect(nextRejected).toHaveBeenCalledTimes(1);
    expect(nextRejected).toHaveBeenCalledWith(expectedError);
  });
});
