import { CircularProgress, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import { Stack } from "@mui/system";
import { useEffect, useState } from "react";
import { AccountId } from "@hashgraph/sdk";
import { useWalletInterface } from "../services/wallets/useWalletInterface";
import { MirrorNodeAccountTokenBalanceWithInfo, MirrorNodeClient } from "../services/wallets/mirrorNodeClient";
import { appConfig } from "../config";

export default function Portfolio() {
  const { accountId } = useWalletInterface();
  const [hbarBalance, setHbarBalance] = useState<number | null>(null);
  const [tokens, setTokens] = useState<MirrorNodeAccountTokenBalanceWithInfo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (accountId === null) {
      setHbarBalance(null);
      setTokens([]);
      return;
    }
    const mirrorNodeClient = new MirrorNodeClient(appConfig.networks.testnet);
    setLoading(true);
    Promise.all([
      mirrorNodeClient.getAccountHBARBalance(accountId),
      mirrorNodeClient.getAccountTokenBalancesWithTokenInfo(AccountId.fromString(accountId)),
    ]).then(([hbar, tokenBalances]) => {
      setHbarBalance(hbar);
      setTokens(tokenBalances);
    }).catch((error) => {
      console.error(error);
    }).finally(() => {
      setLoading(false);
    });
  }, [accountId]);

  const fungibleTokens = tokens.filter(
    (token) => token.info?.type === "FUNGIBLE_COMMON" && token.balance > 0
  );
  const nftTokens = tokens.filter(
    (token) => token.info?.type === "NON_FUNGIBLE_UNIQUE" && (token.nftSerialNumbers?.length ?? 0) > 0
  );

  return (
    <Stack alignItems="center" spacing={4}>
      <Typography variant="h4" color="white">
        Token Portfolio
      </Typography>

      {accountId === null && (
        <Typography variant="body1" color="white">
          Connect your wallet to view its portfolio.
        </Typography>
      )}

      {accountId !== null && (
        <>
          <Typography variant="h6" color="white">
            HBAR Balance: {hbarBalance === null ? "—" : `${hbarBalance} ℏ`}
          </Typography>

          {loading && <CircularProgress />}

          {!loading && (
            <>
              <Stack spacing={1} width="100%" maxWidth="700px">
                <Typography variant="h6" color="white">
                  Fungible Tokens (HTS)
                </Typography>
                {fungibleTokens.length === 0 ? (
                  <Typography variant="body2" color="white">No fungible tokens.</Typography>
                ) : (
                  <TableContainer component={Paper}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          <TableCell>Symbol</TableCell>
                          <TableCell>Token ID</TableCell>
                          <TableCell align="right">Balance</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {fungibleTokens.map((token) => {
                          const adjustedBalance = token.balance / Math.pow(10, Number.parseInt(token.info.decimals));
                          return (
                            <TableRow key={token.token_id}>
                              <TableCell>{token.info.name}</TableCell>
                              <TableCell>{token.info.symbol}</TableCell>
                              <TableCell>{token.token_id}</TableCell>
                              <TableCell align="right">{adjustedBalance}</TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Stack>

              <Stack spacing={1} width="100%" maxWidth="700px">
                <Typography variant="h6" color="white">
                  NFTs (HTS)
                </Typography>
                {nftTokens.length === 0 ? (
                  <Typography variant="body2" color="white">No NFTs.</Typography>
                ) : (
                  <TableContainer component={Paper}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          <TableCell>Token ID</TableCell>
                          <TableCell>Serial Numbers</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {nftTokens.map((token) => (
                          <TableRow key={token.token_id}>
                            <TableCell>{token.info.name}</TableCell>
                            <TableCell>{token.token_id}</TableCell>
                            <TableCell>{token.nftSerialNumbers?.join(", ")}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Stack>
            </>
          )}
        </>
      )}
    </Stack>
  );
}
