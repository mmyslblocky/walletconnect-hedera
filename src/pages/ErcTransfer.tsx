import { Button, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { Stack } from "@mui/system";
import SendIcon from "@mui/icons-material/Send";
import { ethers } from "ethers";
import { useEffect, useState } from "react";
import { useWalletInterface } from "../services/wallets/useWalletInterface";
import { appConfig } from "../config";
import { toEvmAddress } from "../services/wallets/utils";
import { useSnackbar } from "../contexts/SnackbarContext";

type ErcStandard = "ERC20" | "ERC721";

const ERC20_READ_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
];

const ERC721_READ_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function symbol() view returns (string)",
];

const isEvmAddress = (value: string) => /^0x[0-9a-fA-F]{40}$/.test(value.trim());

interface TokenPreview {
  symbol: string;
  decimals: number; // 0 for ERC721
  balance: string; // human-readable balance (token amount for ERC20, owned count for ERC721)
}

export default function ErcTransfer() {
  const { walletInterface, accountId } = useWalletInterface();
  const { openSnackbar } = useSnackbar();
  const [standard, setStandard] = useState<ErcStandard>("ERC20");
  const [contractAddress, setContractAddress] = useState("");
  const [toAccount, setToAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [tokenId, setTokenId] = useState("");
  const [preview, setPreview] = useState<TokenPreview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  // Load token metadata + the connected wallet's balance for the entered contract.
  useEffect(() => {
    setPreview(null);
    setPreviewError(null);
    if (accountId === null || !isEvmAddress(contractAddress)) {
      return;
    }

    let cancelled = false;
    const provider = new ethers.providers.JsonRpcProvider(appConfig.networks.testnet.jsonRpcUrl);
    const ownerEvmAddress = toEvmAddress(accountId);

    const load = async () => {
      try {
        if (standard === "ERC20") {
          const contract = new ethers.Contract(contractAddress.trim(), ERC20_READ_ABI, provider);
          const [symbol, decimals, rawBalance] = await Promise.all([
            contract.symbol(),
            contract.decimals(),
            contract.balanceOf(ownerEvmAddress),
          ]);
          if (cancelled) return;
          setPreview({
            symbol,
            decimals,
            balance: ethers.utils.formatUnits(rawBalance, decimals),
          });
        } else {
          const contract = new ethers.Contract(contractAddress.trim(), ERC721_READ_ABI, provider);
          const [symbol, rawBalance] = await Promise.all([
            contract.symbol(),
            contract.balanceOf(ownerEvmAddress),
          ]);
          if (cancelled) return;
          setPreview({
            symbol,
            decimals: 0,
            balance: rawBalance.toString(),
          });
        }
      } catch (error: any) {
        if (cancelled) return;
        console.warn(error.message ? error.message : error);
        setPreviewError("Could not read token info. Check the contract address and standard.");
      }
    };
    load();

    return () => {
      cancelled = true;
    };
  }, [contractAddress, standard, accountId]);

  const handleSend = async () => {
    if (walletInterface === null) {
      return;
    }
    if (!isEvmAddress(contractAddress)) {
      openSnackbar("Enter a valid 0x contract address.", "warning");
      return;
    }
    if (!toAccount.trim()) {
      openSnackbar("Please enter a recipient.", "warning");
      return;
    }

    let toEvm: string;
    try {
      toEvm = toEvmAddress(toAccount);
    } catch (error) {
      openSnackbar("Invalid recipient account id or address.", "error");
      return;
    }

    let txResult;
    if (standard === "ERC20") {
      if (!amount || Number.parseFloat(amount) <= 0) {
        openSnackbar("Please enter an amount greater than zero.", "warning");
        return;
      }
      const decimals = preview?.decimals ?? 18;
      let rawAmount: string;
      try {
        rawAmount = ethers.utils.parseUnits(amount, decimals).toString();
      } catch (error) {
        openSnackbar("Invalid amount for this token's decimals.", "error");
        return;
      }
      txResult = await walletInterface.transferERC20(contractAddress.trim(), toEvm, rawAmount);
    } else {
      if (tokenId === "" || Number.isNaN(Number.parseInt(tokenId))) {
        openSnackbar("Please enter a token id.", "warning");
        return;
      }
      txResult = await walletInterface.transferERC721(contractAddress.trim(), toEvm, Number.parseInt(tokenId));
    }

    if (txResult) {
      openSnackbar(`${standard} transfer submitted.`, "success", txResult.toString());
    } else {
      openSnackbar(`${standard} transfer failed. Check the console for details.`, "error");
    }
  };

  return (
    <Stack alignItems="center" spacing={4}>
      <Typography variant="h4" color="white">
        ERC20 / ERC721 Transfer
      </Typography>
      {walletInterface === null && (
        <Typography variant="body1" color="white">
          Connect your wallet to transfer ERC20 / ERC721 tokens.
        </Typography>
      )}
      {walletInterface !== null && (
        <Stack spacing={3} alignItems="center">
          <ToggleButtonGroup
            color="primary"
            exclusive
            value={standard}
            onChange={(_event, value) => {
              if (value !== null) {
                setStandard(value);
              }
            }}
          >
            <ToggleButton value="ERC20">ERC20</ToggleButton>
            <ToggleButton value="ERC721">ERC721</ToggleButton>
          </ToggleButtonGroup>

          <TextField
            value={contractAddress}
            onChange={(e) => setContractAddress(e.target.value)}
            label="contract address (0x...)"
            sx={{ width: "420px" }}
          />

          {preview && (
            <Typography variant="body2" color="white">
              {preview.symbol} — your balance: {preview.balance}
              {standard === "ERC721" ? " NFT(s)" : ""}
            </Typography>
          )}
          {previewError && (
            <Typography variant="body2" color="error">
              {previewError}
            </Typography>
          )}

          <Stack direction="row" gap={2} alignItems="center">
            {standard === "ERC20" ? (
              <TextField
                type="number"
                label="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                sx={{ maxWidth: "140px" }}
              />
            ) : (
              <TextField
                type="number"
                label="token id"
                value={tokenId}
                onChange={(e) => setTokenId(e.target.value)}
                sx={{ maxWidth: "140px" }}
              />
            )}
            <Typography>to</Typography>
            <TextField
              value={toAccount}
              onChange={(e) => setToAccount(e.target.value)}
              label="account id or evm address"
            />
            <Button variant="contained" onClick={handleSend}>
              <SendIcon />
            </Button>
          </Stack>
        </Stack>
      )}
    </Stack>
  );
}
