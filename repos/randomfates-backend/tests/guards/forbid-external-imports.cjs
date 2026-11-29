const forbiddenImports = [
  /(?:^|\/)app(?:\.ts)?$/,
  /(?:^|\/)server(?:\.ts)?$/,
  /prisma\.client/,
  /(?:^|\/)infrastructure\/mail(?:\/|$)/,
  /paypal\.gateway/,
  /realtime\.service/,
];

module.exports = (request, options) => {
  const normalizedRequest = request.replaceAll("\\", "/");
  const forbidden = forbiddenImports.find((pattern) => pattern.test(normalizedRequest));

  if (forbidden) {
    throw new Error(`I1-A prohíbe resolver el import externo: ${request}`);
  }

  return options.defaultResolver(request, options);
};

module.exports.forbiddenImports = forbiddenImports;
