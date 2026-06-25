import { Card, CardActionArea, CardContent, Chip, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useWalletInterface } from "../services/wallets/useWalletInterface";

const FEATURES = [
  { path: "/hts", title: "HTS Transfer", description: "Transfer Hedera Token Service fungible tokens & NFTs, and associate tokens." },
  { path: "/hbar", title: "HBAR Transfer", description: "Send native HBAR to any account id or EVM address." },
  { path: "/erc", title: "ERC Transfer", description: "Transfer ERC20 and ERC721 tokens by contract address." },
  { path: "/portfolio", title: "Portfolio", description: "View the connected wallet's HBAR, HTS tokens, and NFTs." },
];

export default function Home() {
  const navigate = useNavigate();
  const { accountId } = useWalletInterface();

  return (
    <Stack alignItems="center" spacing={4}>
      <Typography variant="h4" color="white" textAlign="center">
        Let's buidl a dApp on Hedera
      </Typography>
      <Typography variant="body1" color="white" textAlign="center" maxWidth="600px">
        A starter dApp demonstrating wallet connection plus HBAR, HTS, and ERC token
        operations on the Hedera testnet. Connect a wallet and pick a tool to get started.
      </Typography>
      <Chip
        label={accountId ? `Connected: ${accountId}` : "No wallet connected"}
        color={accountId ? "success" : "default"}
        variant={accountId ? "filled" : "outlined"}
      />
      <Stack
        direction="row"
        flexWrap="wrap"
        justifyContent="center"
        gap={2}
        maxWidth="900px"
      >
        {FEATURES.map((feature) => (
          <Card key={feature.path} sx={{ width: 260 }}>
            <CardActionArea onClick={() => navigate(feature.path)} sx={{ height: "100%" }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {feature.description}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}
