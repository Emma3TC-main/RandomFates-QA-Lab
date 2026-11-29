import { describe, expect, it } from "@jest/globals";
import {
  bulkParticipantsSchema,
  createParticipantSchema,
  listParticipantsQuerySchema,
} from "../../../../src/modules/participants/validators/participant.schemas";
import { ParticipantSource } from "../../../../src/shared/enums/domain.enums";
import { textOfLength } from "../../../fixtures/validator.fixtures";

const validParticipant = {
  fullName: "Synthetic Person",
  identifier: "id-001",
  email: "PERSON@EXAMPLE.COM",
};

describe("validadores Participants", () => {
  it("I1-VAL-PAR-001 [PA/P1] transforma campos y aplica defaults", () => {
    expect(createParticipantSchema.parse(validParticipant)).toEqual({
      fullName: "Synthetic Person",
      identifier: "ID-001",
      email: "person@example.com",
      source: ParticipantSource.MANUAL,
    });
    expect(
      createParticipantSchema.parse({
        ...validParticipant,
        fullName: "  Synthetic Person  ",
        identifier: " id-002 ",
        metadata: { cohort: "test" },
        source: ParticipantSource.API,
      }),
    ).toMatchObject({
      fullName: "Synthetic Person",
      identifier: "ID-002",
      source: ParticipantSource.API,
      metadata: { cohort: "test" },
    });
  });

  it("I1-VAL-PAR-001 [PA/P1] rechaza límites y tipos inválidos del participante", () => {
    expect(createParticipantSchema.safeParse({ ...validParticipant, fullName: "x" }).success).toBe(
      false,
    );
    expect(
      createParticipantSchema.safeParse({ ...validParticipant, fullName: textOfLength(2) }).success,
    ).toBe(true);
    expect(
      createParticipantSchema.safeParse({ ...validParticipant, fullName: textOfLength(150) }).success,
    ).toBe(true);
    expect(
      createParticipantSchema.safeParse({ ...validParticipant, fullName: 123 }).success,
    ).toBe(false);
    expect(
      createParticipantSchema.safeParse({ ...validParticipant, identifier: "" }).success,
    ).toBe(false);
    expect(
      createParticipantSchema.safeParse({ ...validParticipant, identifier: textOfLength(256) }).success,
    ).toBe(false);
    expect(
      createParticipantSchema.safeParse({ ...validParticipant, identifier: textOfLength(255) }).success,
    ).toBe(true);
    expect(createParticipantSchema.safeParse({ ...validParticipant, email: "bad" }).success).toBe(
      false,
    );
    expect(createParticipantSchema.safeParse({ ...validParticipant, source: "OTHER" }).success).toBe(
      false,
    );
  });

  it("I1-VAL-PAR-001 [PA/P1] limita lote a 1..5000 y aplica defaults", () => {
    const parsed = bulkParticipantsSchema.parse({ participants: [validParticipant] });
    expect(parsed.filename).toBe("manual-bulk.json");
    expect(parsed.source).toBe(ParticipantSource.CSV);
    expect(bulkParticipantsSchema.safeParse({ participants: [] }).success).toBe(false);
    expect(
      bulkParticipantsSchema.safeParse({ participants: Array(5000).fill(validParticipant) }).success,
    ).toBe(true);
    expect(
      bulkParticipantsSchema.safeParse({ participants: Array(5001).fill(validParticipant) }).success,
    ).toBe(false);
  });

  it("I1-VAL-PAR-001 [PA/P1] coerciona, limita y limpia query de listado", () => {
    expect(listParticipantsQuerySchema.parse({ search: "  person  " })).toEqual({
      page: 1,
      limit: 50,
      search: "person",
    });
    expect(listParticipantsQuerySchema.parse({ page: "2", limit: "200" })).toMatchObject({
      page: 2,
      limit: 200,
    });
    expect(listParticipantsQuerySchema.safeParse({ page: 0 }).success).toBe(false);
    expect(listParticipantsQuerySchema.safeParse({ limit: 201 }).success).toBe(false);
  });
});
