import { AccountId } from "@hashgraph/sdk";
import { appConfig } from "../../config";

// Purpose: Convert a user-entered recipient (Hedera account id "0.0.x" or an EVM
// "0x..." address) into a 0x-prefixed EVM/solidity address usable in EVM contract calls.
export const toEvmAddress = (accountIdOrEvmAddress: string): string => {
  const trimmed = accountIdOrEvmAddress.trim();
  if (trimmed.toLowerCase().startsWith("0x")) {
    return trimmed;
  }
  // Treat it as a Hedera account id and use its long-zero solidity address.
  return `0x${AccountId.fromString(trimmed).toSolidityAddress()}`;
};

// Purpose: Build a HashScan explorer link for a transaction id (HTS/native) or an EVM tx hash.
export const hashscanTransactionUrl = (idOrHash: string): string => {
  const network = appConfig.networks.testnet.network;
  return `https://hashscan.io/${network}/transaction/${idOrHash}`;
};
