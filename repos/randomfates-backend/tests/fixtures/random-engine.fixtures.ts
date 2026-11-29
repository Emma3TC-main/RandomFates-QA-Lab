export const SEED_S1 = "00".repeat(32);
export const SEED_S2 = "11".repeat(32);

export const PARTICIPANTS = Object.freeze([
  Object.freeze({ id: "participant-1", identifier: "P001", fullName: "Test One" }),
  Object.freeze({ id: "participant-2", identifier: "P002", fullName: "Test Two" }),
  Object.freeze({ id: "participant-3", identifier: "P003", fullName: "Test Three" }),
  Object.freeze({ id: "participant-4", identifier: "P004", fullName: "Test Four" }),
  Object.freeze({ id: "participant-5", identifier: "P005", fullName: "Test Five" }),
]);

export const PRIZES = Object.freeze([
  Object.freeze({ id: "prize-1", quantity: 2 }),
  Object.freeze({ id: "prize-2", quantity: 1 }),
]);

export const participantsFixture = () => PARTICIPANTS.map((participant) => ({ ...participant }));
export const prizesFixture = () => PRIZES.map((prize) => ({ ...prize }));
