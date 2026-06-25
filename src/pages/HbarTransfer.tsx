import { Button, TextField, Typography } from "@mui/material";
import { Stack } from "@mui/system";
import SendIcon from "@mui/icons-material/Send";
import { useCallback, useEffect, useState } from "react";
import { AccountId } from "@hashgraph/sdk";
import { useWalletInterface } from "../services/wallets/useWalletInterface";
import { MirrorNodeClient } from "../services/wallets/mirrorNodeClient";
import { appConfig } from "../config";
import { useSnackbar } from "../contexts/SnackbarContext";

export default function HbarTransfer() {
  const { walletInterface, accountId } = useWalletInterface();
  const { openSnackbar } = useSnackbar();
  const [toAccount, setToAccount] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [balance, setBalance] = useState<number | null>(null);

  const refreshBalance = useCallback(() => {
    if (accountId === null) {
      setBalance(null);
      return;
    }
    const mirrorNodeClient = new MirrorNodeClient(appConfig.networks.testnet);
    mirrorNodeClient.getAccountHBARBalance(accountId)
      .then(setBalance)
      .catch((error) => console.error(error));
  }, [accountId]);

  useEffect(() => {
    refreshBalance();
  }, [refreshBalance]);

  // Accept either a Hedera account id ("0.0.x") or an EVM "0x..." address.
  const parseRecipient = (input: string): AccountId => {
    const trimmed = input.trim();
    return trimmed.toLowerCase().startsWith("0x")
      ? AccountId.fromEvmAddress(0, 0, trimmed)
      : AccountId.fromString(trimmed);
  };

  return (
    <Stack alignItems="center" spacing={4}>
      <Typography variant="h4" color="white">
        HBAR Transfer
      </Typography>
      {walletInterface === null && (
        <Typography variant="body1" color="white">
          Connect your wallet to transfer HBAR.
        </Typography>
      )}
      {walletInterface !== null && (
        <>
          <Typography variant="body1" color="white">
            Balance: {balance === null ? "loading..." : `${balance} ℏ`}
          </Typography>
          <Stack direction="row" gap={2} alignItems="center">
            <Typography>Send</Typography>
            <TextField
              type="number"
              label="amount (HBAR)"
              value={amount}
              onChange={(e) => setAmount(Number.parseFloat(e.target.value))}
              sx={{ maxWidth: "140px" }}
            />
            <Typography>to</Typography>
            <TextField
              value={toAccount}
              onChange={(e) => setToAccount(e.target.value)}
              label="account id or evm address"
            />
            <Button
              variant="contained"
              onClick={async () => {
                if (!toAccount.trim()) {
                  openSnackbar("Please enter a recipient.", "warning");
                  return;
                }
                if (!amount || amount <= 0) {
                  openSnackbar("Please enter an amount greater than zero.", "warning");
                  return;
                }
                let recipient: AccountId;
                try {
                  recipient = parseRecipient(toAccount);
                } catch (error) {
                  openSnackbar("Invalid recipient account id or address.", "error");
                  return;
                }
                const txResult = await walletInterface.transferHBAR(recipient, amount);
                if (txResult) {
                  openSnackbar("HBAR transfer submitted.", "success", txResult.toString());
                  refreshBalance();
                } else {
                  openSnackbar("HBAR transfer failed. Check the console for details.", "error");
                }
              }}
            >
              <SendIcon />
            </Button>
          </Stack>
        </>
      )}
    </Stack>
  );
}
