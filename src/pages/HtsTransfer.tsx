import { Button, MenuItem, TextField, Typography } from "@mui/material";
import { Stack } from "@mui/system";
import { useWalletInterface } from "../services/wallets/useWalletInterface";
import SendIcon from '@mui/icons-material/Send';
import { useEffect, useState } from "react";
import { AccountId, TokenId } from "@hashgraph/sdk";
import { MirrorNodeAccountTokenBalanceWithInfo, MirrorNodeClient } from "../services/wallets/mirrorNodeClient";
import { appConfig } from "../config";
import { useSnackbar } from "../contexts/SnackbarContext";

const UNSELECTED_SERIAL_NUMBER = -1;

export default function HtsTransfer() {
    const { walletInterface, accountId } = useWalletInterface();
    const { openSnackbar } = useSnackbar();
    const [toAccountId, setToAccountId] = useState("");
    const [amount, setAmount] = useState<number>(0);
    // include all of this necessary for dropdown
    const [availableTokens, setAvailableTokens] = useState<MirrorNodeAccountTokenBalanceWithInfo[]>([]);
    const [selectedTokenId, setSelectedTokenId] = useState<string>('');
    const [serialNumber, setSerialNumber] = useState<number>(UNSELECTED_SERIAL_NUMBER);

    const [tokenIdToAssociate, setTokenIdToAssociate] = useState("");

    // include all of this necessary for dropdown
    // Purpose: Get the account token balances with token info for the current account and set them to state
    useEffect(() => {
        if (accountId === null) {
            return;
        }
        const mirrorNodeClient = new MirrorNodeClient(appConfig.networks.testnet);
        // Get token balance with token info for the current account
        mirrorNodeClient.getAccountTokenBalancesWithTokenInfo(AccountId.fromString(accountId)).then((tokens) => {
            // set to state
            setAvailableTokens(tokens);
            console.log(tokens);
        }).catch((error) => {
            console.error(error);
        });
    }, [accountId])

    // include all of this necessary for dropdown
    // Filter out tokens with a balance of 0
    const tokensWithNonZeroBalance = availableTokens.filter((token) => token.balance > 0);
    // include all of this necessary for dropdown
    // Get the selected token balance with info
    const selectedTokenBalanceWithInfo = availableTokens.find((token) => token.token_id === selectedTokenId);

    // include all of this necessary for dropdown
    // reset amount and serial number when token id changes
    useEffect(() => {
        setAmount(0);
        setSerialNumber(UNSELECTED_SERIAL_NUMBER);
    }, [selectedTokenId]);

    return (
        <Stack alignItems="center" spacing={4}>
            <Typography
                variant="h4"
                color="white"
            >
                HTS Token Transfer
            </Typography>
            {walletInterface === null && (
                <Typography variant="body1" color="white">
                    Connect your wallet to transfer and associate HTS tokens.
                </Typography>
            )}
            {walletInterface !== null && (
                <>
                    <Stack
                        direction='row'
                        gap={2}
                        alignItems='center'
                    >
                        <Typography>
                            Transfer
                        </Typography>
                        <TextField
                            label='Available Tokens'
                            value={selectedTokenId}
                            select
                            onChange={(e) => setSelectedTokenId(e.target.value)}
                            sx={{
                                width: '250px',
                                height: '50px',
                            }}
                        >
                            <MenuItem
                                value={''}
                            >
                                Select a token
                            </MenuItem>
                            {tokensWithNonZeroBalance.map((token) => {
                                    const tokenBalanceAdjustedForDecimals = token.balance / Math.pow(10, Number.parseInt(token.info.decimals));
                                    return (
                                        <MenuItem
                                            key={token.token_id}
                                            value={token.token_id}
                                        >
                                            {token.info.name}({token.token_id}): ({tokenBalanceAdjustedForDecimals})
                                        </MenuItem>
                                    );
                                }
                            )}
                        </TextField>
                        {selectedTokenBalanceWithInfo?.info?.type === "NON_FUNGIBLE_UNIQUE" && (
                            <TextField
                                label='Serial Number'
                                select
                                value={serialNumber.toString()}
                                onChange={(e) => setSerialNumber(Number.parseInt(e.target.value))}
                                sx={{
                                    width: '190px',
                                    height: '50px',
                                }}
                            >
                                <MenuItem
                                    value={UNSELECTED_SERIAL_NUMBER}
                                >
                                    Select a Serial Number
                                </MenuItem>
                                {selectedTokenBalanceWithInfo.nftSerialNumbers?.map((serialNumber) => {
                                        return (
                                            <MenuItem
                                                key={serialNumber}
                                                value={serialNumber}
                                            >
                                                {serialNumber}
                                            </MenuItem>
                                        );
                                    }
                                )}
                            </TextField>
                        )}
                        {selectedTokenBalanceWithInfo?.info?.type === "FUNGIBLE_COMMON" && (
                            <TextField
                                type='number'
                                label='amount'
                                value={amount}
                                onChange={(e) => setAmount(parseInt(e.target.value))}
                                sx={{
                                    maxWidth: '100px'
                                }}
                            />
                        )}
                        {/* not included in the dropdown stage. this is in the association/send stage */}
                        <Typography>
                            HTS Token
                            to
                        </Typography>
                        <TextField
                            value={toAccountId}
                            onChange={(e) => setToAccountId(e.target.value)}
                            label='account id or evm address'
                        />
                        <Button
                            variant='contained'
                            onClick={async () => {
                                if (selectedTokenBalanceWithInfo === undefined) {
                                    openSnackbar("Please select a token to transfer.", "warning");
                                    return;
                                }

                                // check if receiver has associated
                                const mirrorNodeClient = new MirrorNodeClient(appConfig.networks.testnet);
                                const isAssociated = await mirrorNodeClient.isAssociated(AccountId.fromString(toAccountId), selectedTokenId);
                                if (!isAssociated) {
                                    openSnackbar(`Receiver is not associated with token id: ${selectedTokenId}`, "error");
                                    return;
                                }
                                let txResult;
                                if (selectedTokenBalanceWithInfo.info.type === "NON_FUNGIBLE_UNIQUE") {
                                    txResult = await walletInterface.transferNonFungibleToken(
                                        AccountId.fromString(toAccountId),
                                        TokenId.fromString(selectedTokenId),
                                        serialNumber);
                                } else {
                                    const amountWithDecimals = amount * Math.pow(10, Number.parseInt(selectedTokenBalanceWithInfo.info.decimals));
                                    txResult = await walletInterface.transferFungibleToken(
                                        AccountId.fromString(toAccountId),
                                        TokenId.fromString(selectedTokenId),
                                        amountWithDecimals);
                                }
                                if (txResult) {
                                    openSnackbar("Token transfer submitted.", "success", txResult.toString());
                                } else {
                                    openSnackbar("Token transfer failed. Check the console for details.", "error");
                                }
                            }}
                        >
                            <SendIcon />
                        </Button>
                    </Stack>
                    <Stack
                        direction='row'
                        gap={2}
                        alignItems='center'
                    >
                        <TextField
                            value={tokenIdToAssociate}
                            label='token id'
                            onChange={(e) => setTokenIdToAssociate(e.target.value)}
                        />
                        <Button
                            variant='contained'
                            onClick={async () => {
                                if (tokenIdToAssociate === "") {
                                    openSnackbar("Token Id is empty.", "warning");
                                    return;
                                }
                                const txResult = await walletInterface.associateToken(TokenId.fromString(tokenIdToAssociate));
                                if (txResult) {
                                    openSnackbar("Token association submitted.", "success", txResult.toString());
                                } else {
                                    openSnackbar("Token association failed. Check the console for details.", "error");
                                }
                            }}
                        >
                            Associate Token
                        </Button>
                    </Stack>
                </>
            )}
        </Stack>
    )
}
