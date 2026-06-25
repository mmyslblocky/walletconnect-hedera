import { AccountId, ContractId, TokenId, TransactionId } from "@hashgraph/sdk";
import { ContractFunctionParameterBuilder } from "./contractFunctionParameterBuilder";

export interface WalletInterface {
  executeContractFunction: (contractId: ContractId, functionName: string, functionParameters: ContractFunctionParameterBuilder, gasLimit: number) => Promise<TransactionId | string | null>;
  disconnect: () => void;
  transferHBAR: (toAddress: AccountId, amount: number) => Promise<TransactionId | string | null>;
  transferFungibleToken: (toAddress: AccountId, tokenId: TokenId, amount: number) => Promise<TransactionId | string | null>;
  transferNonFungibleToken: (toAddress: AccountId, tokenId: TokenId, serialNumber: number) => Promise<TransactionId | string | null>;
  associateToken: (tokenId: TokenId) => Promise<TransactionId | string | null>;
  // ERC transfers. contractAddress and toEvmAddress are 0x-prefixed EVM addresses.
  // rawAmount is the integer token amount already scaled by the token's decimals (as a string).
  transferERC20: (contractEvmAddress: string, toEvmAddress: string, rawAmount: string) => Promise<TransactionId | string | null>;
  transferERC721: (contractEvmAddress: string, toEvmAddress: string, tokenId: number) => Promise<TransactionId | string | null>;
}