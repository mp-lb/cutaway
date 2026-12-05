import { checkEndpoint } from "./checkEndpoint";
import type { Endpoint } from "./Endpoint";
import type { Problem } from "./Problem";
import type { Program } from "./Program";

export type EndpointCheck = {
  endpoint: Endpoint;
  problems: Problem[];
};

/** Checks every endpoint, including that no two share a name. */
export const checkProgram = (program: Program): EndpointCheck[] => {
  const seen = new Set<string>();

  return program.endpoints.map((endpoint) => {
    const problems = checkEndpoint(endpoint);

    if (seen.has(endpoint.name)) {
      problems.push({
        nodeId: endpoint.id,
        message: `Another endpoint is already called "${endpoint.name}".`,
      });
    }

    seen.add(endpoint.name);

    return { endpoint, problems };
  });
};
